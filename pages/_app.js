import { SessionProvider, useSession } from 'next-auth/react';
import '../styles/globals.css';

// IMPROVEMENT FDC: Existierender Supabase-Client aus Datei "supabaseClient.js" importieren
import { supabaseAuth } from '../lib/supabaseClient';

function MyApp({ Component, pageProps }) {
  return (
    <SessionProvider session={pageProps.session}>
      <Component {...pageProps} />
    </SessionProvider>
  );
}

export default MyApp;

// Store user in Supabase when they log in
async function storeUserInSupabase(user) {
  if (!user) return;

  const { data, error } = await supabaseAuth
    .from('users')
    .upsert([
      {
        id: user.id,
        email: user.email,
        name: user.name,
        created_at: new Date(),
        last_login: new Date(),
      }
    ]);

  if (error) {
    console.error("Error saving user to Supabase:", error);
  }
}
