import { SessionProvider, useSession } from 'next-auth/react';
import '../styles/globals.css';
// Line changed by FDC - DIFA HS25: Existierender Supabase-Client aus Datei "supabaseClient.js" importieren
import { supabaseAuth } from '../lib/supabaseClient';

// new Component added by FDC - DIFA HS25
import AuthSync from '../components/AuthSync'

// modified by FDC to use Auth User Store
function MyApp({ Component, pageProps: { session, ...pageProps } }) {
  return (
    <SessionProvider session={session}>
      <AuthSync>
        <Component {...pageProps} />
      </AuthSync>
    </SessionProvider>
  )
}

export default MyApp;

// Store user in Supabase when they log in
// ZUSATZ FDC: Diese Funktion wird nie gebraucht, Tabelle User existiert auf dem Public schema gar nicht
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
