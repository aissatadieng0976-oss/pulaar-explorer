import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { useServerFn } from '@tanstack/react-start';
import { supabase } from '@/integrations/supabase/client';
import { getAccountAccess } from '@/lib/account-access.functions';
type Access = Awaited<ReturnType<typeof getAccountAccess>>;
const Context=createContext<{user:User|null;access:Access|null;loading:boolean;error:string;refresh:()=>Promise<void>}>({user:null,access:null,loading:true,error:'',refresh:async()=>{}});
export function AccountProvider({children}:{children:ReactNode}){
 const [user,setUser]=useState<User|null>(null);const [access,setAccess]=useState<Access|null>(null);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
 const read=useServerFn(getAccountAccess);
 const refresh=async()=>{
  setError('');const {data,error:authError}=await supabase.auth.getUser();
  if(authError||!data.user){setUser(null);setAccess(null);setLoading(false);return;}
  setUser(data.user);
  try{setAccess(await read());}catch{setError('Votre accès ne peut pas être vérifié actuellement.');setAccess(null);}finally{setLoading(false);}
 };
 useEffect(()=>{void refresh();const {data}=supabase.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT'){setUser(null);setAccess(null);setLoading(false);}else if(event==='SIGNED_IN'||event==='USER_UPDATED')window.setTimeout(()=>void refresh(),0);});const onAccess=()=>void refresh();window.addEventListener('pulaar:access-changed',onAccess);const id=window.setInterval(()=>void refresh(),60000);return()=>{data.subscription.unsubscribe();window.removeEventListener('pulaar:access-changed',onAccess);window.clearInterval(id);};},[]);
 return <Context.Provider value={{user,access,loading,error,refresh}}>{children}</Context.Provider>;
}
export const useAccount=()=>useContext(Context);
