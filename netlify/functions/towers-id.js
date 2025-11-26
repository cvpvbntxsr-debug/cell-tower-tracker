const { getSupabaseClient, getCorsHeaders, handleCors } = require('./utils/db');

exports.handler = async (event, context) => {
  // Handle CORS preflight
  const corsResponse = handleCors(event);
  if (corsResponse) return corsResponse;

  const headers = getCorsHeaders();

  try {
    const supabase = getSupabaseClient();
    const { httpMethod, path } = event;

    // Extract ID from path (format: /.netlify/functions/towers-id/123)
    const id = path.split('/').pop();

    if (!id || id === 'towers-id') {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Tower ID is required' })
      };
    }

    // GET - Fetch single tower
    if (httpMethod === 'GET') {
      const { data, error } = await supabase
        .from('towers')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return {
            statusCode: 404,
            headers,
            body: JSON.stringify({ error: 'Tower not found' })
          };
        }
        throw error;
      }

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(data)
      };
    }

    // PUT - Update tower
    if (httpMethod === 'PUT') {
      const updates = JSON.parse(event.body);

      const allowedFields = [
        'cell_id', 'lac', 'mcc', 'mnc', 'network', 'latitude', 'longitude',
        'signal_strength', 'technology', 'frequency', 'address', 'notes', 'verified'
      ];

      // Filter to only allowed fields
      const filteredUpdates = {};
      Object.keys(updates).forEach(key => {
        if (allowedFields.includes(key)) {
          filteredUpdates[key] = updates[key];
        }
      });

      if (Object.keys(filteredUpdates).length === 0) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ error: 'No valid fields to update' })
        };
      }

      const { data, error } = await supabase
        .from('towers')
        .update(filteredUpdates)
        .eq('id', id)
        .select();

      if (error) throw error;

      if (data.length === 0) {
        return {
          statusCode: 404,
          headers,
          body: JSON.stringify({ error: 'Tower not found' })
        };
      }

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ message: 'Tower updated successfully', tower: data[0] })
      };
    }

    // DELETE - Delete tower
    if (httpMethod === 'DELETE') {
      const { error } = await supabase
        .from('towers')
        .delete()
        .eq('id', id);

      if (error) throw error;

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ message: 'Tower deleted successfully' })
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
