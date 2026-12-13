/** Standalone dummy-only entry: bypasses neither real auth nor production API policies. */
import {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {HashRouter} from 'react-router-dom';
import {Provider} from 'react-redux';
import {store} from './store';
import {HeaderProvider} from './contexts/HeaderContext';
import {CinevaProgram} from './features/cineva-shared/CinevaProgram';
import {CinevaVendorTheme} from './features/cineva-shared/CinevaVendorTheme';
import {Button} from './components/ui/button';
import {Moon, Sun} from 'lucide-react';
import './index.css';
function Preview(){const [dark,setDark]=useState(false);return <Provider store={store}><HeaderProvider><CinevaVendorTheme><HashRouter>{/* Preview-only: tombol tema masuk slot kanan header (HeaderActions), bukan melayang sendiri. */}<CinevaProgram basePath="" headerExtras={<Button variant="ghost" className="min-h-11 min-w-11 px-2 lg:px-4" aria-label={dark?'Tema terang':'Tema gelap'} onClick={()=>{document.documentElement.classList.toggle('dark',!dark);setDark(!dark);}}>{dark?<Sun className="h-4 w-4 lg:hidden" aria-hidden="true"/>:<Moon className="h-4 w-4 lg:hidden" aria-hidden="true"/>}<span className="hidden lg:inline">{dark?'Tema terang':'Tema gelap'}</span></Button>}/></HashRouter></CinevaVendorTheme></HeaderProvider></Provider>;}
createRoot(document.getElementById('root')!).render(<Preview/>);
