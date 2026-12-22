/* Public configuration. These values are SAFE to expose: the Supabase anon key only works within the
   Row Level Security rules in supabase-schema.sql, and the Web3Forms key can only send mail to your inbox.
   NEVER put a Supabase service_role key or any password here. See SETUP.md. */
window.BISORA_CONFIG = {
  SUPABASE_URL: '',        // e.g. https://abcdxyz.supabase.co
  SUPABASE_ANON_KEY: '',   // Project Settings > API > anon public key
  WEB3FORMS_KEY: ''        // from web3forms.com (sends the notification email to bisorastudio@gmail.com)
};
