import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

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

    const url = new URL(req.url);
    const period = url.searchParams.get("period") || "30";
    const daysAgo = parseInt(period);
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysAgo);

    const { data: transactions, error: txError } = await supabase
      .from("transactions")
      .select(`
        *,
        categories (id, name, type, color, icon)
      `)
      .eq("user_id", user.id)
      .gte("date", startDate.toISOString().split("T")[0])
      .order("date", { ascending: true });

    if (txError) throw txError;

    const analysis = analyzeTrends(transactions || []);

    return new Response(JSON.stringify(analysis), {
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

function analyzeTrends(transactions: any[]) {
  const dailyData: Record<string, { income: number; expense: number; date: string }> = {};
  const categoryBreakdown: Record<string, { name: string; amount: number; color: string; icon: string; count: number }> = {};
  const monthlyComparison: Record<string, { income: number; expense: number; net: number }> = {};
  
  let totalIncome = 0;
  let totalExpense = 0;
  let largestTransaction = { amount: 0, description: "", date: "" };

  transactions.forEach(tx => {
    const date = tx.date.split("T")[0];
    const amount = Number(tx.amount);
    const month = date.substring(0, 7);

    if (!dailyData[date]) {
      dailyData[date] = { income: 0, expense: 0, date };
    }

    if (tx.type === "income") {
      dailyData[date].income += amount;
      totalIncome += amount;
      if (!monthlyComparison[month]) monthlyComparison[month] = { income: 0, expense: 0, net: 0 };
      monthlyComparison[month].income += amount;
    } else {
      dailyData[date].expense += amount;
      totalExpense += amount;
      if (!monthlyComparison[month]) monthlyComparison[month] = { income: 0, expense: 0, net: 0 };
      monthlyComparison[month].expense += amount;

      const categoryName = tx.categories?.name || "Uncategorized";
      const categoryColor = tx.categories?.color || "#6B7280";
      const categoryIcon = tx.categories?.icon || "help-circle";
      
      if (!categoryBreakdown[categoryName]) {
        categoryBreakdown[categoryName] = {
          name: categoryName,
          amount: 0,
          color: categoryColor,
          icon: categoryIcon,
          count: 0
        };
      }
      categoryBreakdown[categoryName].amount += amount;
      categoryBreakdown[categoryName].count += 1;
    }

    if (amount > largestTransaction.amount) {
      largestTransaction = {
        amount,
        description: tx.description || tx.merchant || "Transaction",
        date: tx.date
      };
    }
  });

  Object.keys(monthlyComparison).forEach(month => {
    monthlyComparison[month].net = monthlyComparison[month].income - monthlyComparison[month].expense;
  });

  const sortedCategories = Object.values(categoryBreakdown)
    .sort((a, b) => b.amount - a.amount);

  const averageDailySpending = totalExpense / Math.max(Object.keys(dailyData).length, 1);
  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0;
  const netCashFlow = totalIncome - totalExpense;

  const timeSeriesData = Object.values(dailyData)
    .map(d => ({
      date: d.date,
      income: d.income,
      expense: d.expense,
      net: d.income - d.expense
    }));

  const spendingVelocity = transactions.filter(t => t.type === "expense").length / 
    Math.max(Object.keys(dailyData).length, 1);

  return {
    summary: {
      totalIncome,
      totalExpense,
      netCashFlow,
      savingsRate: parseFloat(savingsRate.toFixed(2)),
      averageDailySpending: parseFloat(averageDailySpending.toFixed(2)),
      transactionCount: transactions.length,
      spendingVelocity: parseFloat(spendingVelocity.toFixed(2)),
    },
    categoryBreakdown: sortedCategories,
    timeSeriesData,
    monthlyComparison: Object.entries(monthlyComparison).map(([month, data]) => ({
      month,
      ...data
    })),
    largestTransaction,
    topSpendingDay: Object.values(dailyData)
      .sort((a, b) => b.expense - a.expense)[0] || null,
  };
}