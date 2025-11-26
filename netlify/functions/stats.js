const { getSupabaseClient, getCorsHeaders, handleCors } = require('./utils/db');

exports.handler = async (event, context) => {
  // Handle CORS preflight
  const corsResponse = handleCors(event);
  if (corsResponse) return corsResponse;

  const headers = getCorsHeaders();

  try {
    const supabase = getSupabaseClient();

    // Get total count
    const { count: totalCount, error: countError } = await supabase
      .from('towers')
      .select('*', { count: 'exact', head: true });

    if (countError) throw countError;

    // Get all towers for grouping (for small datasets)
    // For large datasets, you'd want to use Supabase's aggregation functions
    const { data: allTowers, error: allError } = await supabase
      .from('towers')
      .select('network, technology');

    if (allError) throw allError;

    // Group by network
    const networkStats = {};
    const technologyStats = {};

    allTowers.forEach(tower => {
      // Network stats
      const network = tower.network || 'Unknown';
      networkStats[network] = (networkStats[network] || 0) + 1;

      // Technology stats
      const technology = tower.technology || 'Unknown';
      technologyStats[technology] = (technologyStats[technology] || 0) + 1;
    });

    // Convert to array format
    const by_network = Object.entries(networkStats).map(([network, count]) => ({
      network,
      count
    }));

    const by_technology = Object.entries(technologyStats).map(([technology, count]) => ({
      technology,
      count
    }));

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        total_towers: totalCount,
        by_network,
        by_technology
      })
    };

  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    };
  }
};
