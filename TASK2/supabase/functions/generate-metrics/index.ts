import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: services } = await supabase
      .from('services')
      .select('id');

    if (!services || services.length === 0) {
      return new Response(
        JSON.stringify({ message: 'No services to generate metrics for' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const metricsData = services.map(service => ({
      service_id: service.id,
      cpu_usage: Math.random() * 100,
      memory_usage: Math.random() * 100,
      response_time: Math.random() * 1000,
      timestamp: new Date().toISOString(),
    }));

    await supabase.from('metrics').insert(metricsData);

    const logData = services.map(service => ({
      service_id: service.id,
      level: ['info', 'warn', 'error'][Math.floor(Math.random() * 3)],
      message: `Log entry ${new Date().toLocaleTimeString()}`,
      timestamp: new Date().toISOString(),
    }));

    await supabase.from('logs').insert(logData);

    for (const service of services) {
      const shouldCreateAlert = Math.random() > 0.9;
      if (shouldCreateAlert) {
        await supabase.from('alerts').insert({
          service_id: service.id,
          rule: {
            metric: 'cpu_usage',
            operator: '>',
            threshold: 80,
            duration: 5,
          },
          status: 'active',
          notified: false,
        });
      }
    }

    return new Response(
      JSON.stringify({ message: 'Metrics generated successfully', count: metricsData.length }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});