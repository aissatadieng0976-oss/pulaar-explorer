import { useState } from 'react';
import { Smartphone, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
export function InstallGuide(){
 const [open,setOpen]=useState(false);
 return <section className="install-guide mx-auto max-w-5xl px-5 py-5 text-center space-y-3"><p className="text-sm">Disponible sur tous vos écrans (Android, iOS / iPhone, Mac, PC & Web)</p><Button variant="outline" className="sadel-control h-auto whitespace-normal min-h-11" onClick={()=>setOpen(true)}><Smartphone/>Ajouter à l’écran d’accueil</Button>
 {open&&<div role="dialog" aria-modal="true" aria-labelledby="install-title" className="fixed inset-0 z-[200] account-entry p-6 grid place-items-center"><div className="max-w-md space-y-5"><div className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 items-center"><h2 id="install-title" className="font-display text-3xl">Installer Pulaagu</h2><Button variant="ghost" size="icon" aria-label="Fermer le guide" onClick={()=>setOpen(false)}><X/></Button></div><p><strong>iPhone / iPad :</strong> dans Safari, ouvrez Partager puis « Sur l’écran d’accueil ».</p><p><strong>Android :</strong> dans Chrome, ouvrez le menu ⋮ puis « Ajouter à l’écran d’accueil » ou « Installer l’application ».</p><p><strong>Mac / PC :</strong> utilisez l’icône d’installation de Chrome ou Edge ; sur Safari Mac, choisissez Fichier → Ajouter au Dock.</p><Button className="sadel-action" onClick={()=>setOpen(false)}>Fermer</Button></div></div>}
 </section>;
}
