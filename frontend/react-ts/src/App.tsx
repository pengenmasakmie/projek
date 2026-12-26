import {
  BrowserRouter,
  Routes,
  Route,
} from 'react-router-dom';

import MainLayout from './components/layout/mainLayout';

import Dashboard from './pages/Dashboard';
import MapPage from './pages/MapPage';
import Statistics from './pages/Statistics';
import PlaceHolderPage from './pages/PlaceholderPage';


function App(){
  return(
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout/>}>
          
          <Route path='/' element={<Dashboard/>}/>

          <Route path='/map' element={<MapPage/>}/>

          <Route path='/layers' element={<PlaceHolderPage title='Manajemen Layer'/>}/>

          <Route path="/statistics" element={<Statistics />}/>

          <Route path="/search" element={ <PlaceHolderPage title="Pencarian Data" />}/>

          <Route path="/settings" element={<PlaceHolderPage title="Pengaturan" />}/>
        
        
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App