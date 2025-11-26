const { getSupabaseClient, getCorsHeaders, handleCors } = require('./utils/db');

exports.handler = async (event, context) => {
  // Handle CORS preflight
  const corsResponse = handleCors(event);
  if (corsResponse) return corsResponse;

  const headers = getCorsHeaders();

  try {
    const supabase = getSupabaseClient();
    const { httpMethod, queryStringParameters } = event;

    // GET - Fetch all towers with optional filters
    if (httpMethod === 'GET') {
      let query = supabase
        .from('towers')
        .select('*')
        .order('created_at', { ascending: false });

      // Apply filters
      if (queryStringParameters?.network) {
        query = query.eq('network', queryStringParameters.network);
      }
      if (queryStringParameters?.technology) {
        query = query.eq('technology', queryStringParameters.technology);
      }
      if (queryStringParameters?.verified !== undefined) {
        query = query.eq('verified', queryStringParameters.verified === 'true');
      }

      const { data, error } = await query;

      if (error) throw error;

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ towers: data, count: data.length })
      };
    }

    // POST - Create new tower
    if (httpMethod === 'POST') {
      const towerData = JSON.parse(event.body);

      // Validation
      if (!towerData.latitude || !towerData.longitude) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ error: 'Latitude and longitude are required' })
        };
      }

      // Insert tower
      const { data, error } = await supabase
        .from('towers')
        .insert([{
          cell_id: towerData.cell_id,
          lac: towerData.lac,
          mcc: towerData.mcc,
          mnc: towerData.mnc,
          network: towerData.network,
          latitude: parseFloat(towerData.latitude),
          longitude: parseFloat(towerData.longitude),
          signal_strength: towerData.signal_strength ? parseInt(towerData.signal_strength) : null,
          technology: towerData.technology,
          frequency: towerData.frequency,
          address: towerData.address,
          notes: towerData.notes,
          contributor_name: towerData.contributor_name,
          contributor_email: towerData.contributor_email,
          source: 'user',
          verified: false
        }])
        .select();

      if (error) throw error;

      return {
        statusCode: 201,
        headers,
        body: JSON.stringify({
          message: 'Tower added successfully',
          id: data[0].id,
          tower: data[0]
        })
      };
    }

    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method not allowed' })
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
