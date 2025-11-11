import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface Transaction {
  id: string;
  amount: number;
  type: string;
  category_id: string;
  date: string;
  merchant: string;
  description: string;
}

interface Category {
  id: string;
  name: string;
  type: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "No authorization header" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);

    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Invalid token" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: transactions, error: txError } = await supabase
      .from("transactions")
      .select("*")
      .eq("user_id", user.id)
      .order("date", { ascending: false })
      .limit(100);

    if (txError) throw txError;

    const { data: categories } = await supabase
      .from("categories")
      .select("*")
      .eq("user_id", user.id);

    const insights = generateInsights(transactions || [], categories || [], user.id);

    for (const insight of insights) {
      await supabase.from("ai_insights").insert(insight);
    }

    return new Response(JSON.stringify({ insights, count: insights.length }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});

function generateInsights(transactions: Transaction[], categories: Category[], userId: string) {
  const insights = [];
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  
  const recentTransactions = transactions.filter(
    t => new Date(t.date) >= thirtyDaysAgo
  );

  const expensesByCategory = recentTransactions
    .filter(t => t.type === "expense")
    .reduce((acc, t) => {
      const catId = t.category_id || "uncategorized";
      acc[catId] = (acc[catId] || 0) + Number(t.amount);
      return acc;
    }, {} as Record<string, number>);

  const topCategory = Object.entries(expensesByCategory)
    .sort(([, a], [, b]) => b - a)[0];

  if (topCategory) {
    const category = categories.find(c => c.id === topCategory[0]);
    insights.push({
      user_id: userId,
      insight_type: "spending_pattern",
      title: `High Spending Alert: ${category?.name || "Uncategorized"}`,
      description: `You've spent $${topCategory[1].toFixed(2)} on ${category?.name || "uncategorized expenses"} in the last 30 days. This represents your largest expense category.`,
      priority: topCategory[1] > 500 ? "high" : "medium",
      category_id: category?.id || null,
      amount_impact: topCategory[1],
      confidence_score: 0.85,
      is_read: false,
      expires_at: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    });
  }

  const totalIncome = recentTransactions
    .filter(t => t.type === "income")
    .reduce((sum, t) => sum + Number(t.amount), 0);
  
  const totalExpense = recentTransactions
    .filter(t => t.type === "expense")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  if (totalIncome > 0) {
    const savingsRate = ((totalIncome - totalExpense) / totalIncome) * 100;
    
    if (savingsRate < 10) {
      insights.push({
        user_id: userId,
        insight_type: "saving_opportunity",
        title: "Low Savings Rate Detected",
        description: `Your current savings rate is ${savingsRate.toFixed(1)}%. Financial experts recommend saving at least 20% of your income. Consider reducing discretionary spending.`,
        priority: "high",
        category_id: null,
        amount_impact: totalIncome * 0.20 - (totalIncome - totalExpense),
        confidence_score: 0.92,
        is_read: false,
        expires_at: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      });
    } else if (savingsRate > 30) {
      insights.push({
        user_id: userId,
        insight_type: "saving_opportunity",
        title: "Excellent Savings Performance!",
        description: `Outstanding! You're saving ${savingsRate.toFixed(1)}% of your income. Consider investing surplus funds for long-term growth.`,
        priority: "low",
        category_id: null,
        amount_impact: totalIncome - totalExpense,
        confidence_score: 0.95,
        is_read: false,
        expires_at: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      });
    }
  }

  const transactionsByDay = recentTransactions.reduce((acc, t) => {
    const day = t.date.split("T")[0];
    acc[day] = (acc[day] || 0) + (t.type === "expense" ? Number(t.amount) : 0);
    return acc;
  }, {} as Record<string, number>);

  const avgDailySpending = Object.values(transactionsByDay).reduce((a, b) => a + b, 0) / 
    Math.max(Object.keys(transactionsByDay).length, 1);

  Object.entries(transactionsByDay).forEach(([day, amount]) => {
    if (amount > avgDailySpending * 2.5) {
      insights.push({
        user_id: userId,
        insight_type: "anomaly",
        title: "Unusual Spending Detected",
        description: `On ${day}, you spent $${amount.toFixed(2)}, which is ${((amount / avgDailySpending - 1) * 100).toFixed(0)}% higher than your average daily spending.`,
        priority: "medium",
        category_id: null,
        amount_impact: amount - avgDailySpending,
        confidence_score: 0.78,
        is_read: false,
        expires_at: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString(),
      });
    }
  });

  const recurringTransactions = transactions.filter(t => t.is_recurring);
  if (recurringTransactions.length > 0) {
    const monthlyRecurring = recurringTransactions
      .filter(t => t.type === "expense")
      .reduce((sum, t) => sum + Number(t.amount), 0);
    
    insights.push({
      user_id: userId,
      insight_type: "prediction",
      title: "Monthly Recurring Expenses Forecast",
      description: `You have $${monthlyRecurring.toFixed(2)} in recurring monthly expenses. Budget accordingly for the next billing cycle.`,
      priority: "medium",
      category_id: null,
      amount_impact: monthlyRecurring,
      confidence_score: 0.88,
      is_read: false,
      expires_at: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    });
  }

  return insights;
}