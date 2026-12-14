import { BrowserRouter, Routes, Route } from 'react-router-dom';

import { DatePicker, ConfigProvider } from 'antd'

// 1. Importar o locale do Antd
import ptBR from 'antd/locale/pt_BR';

// 2. Importar o locale do Day.js
import 'dayjs/locale/pt-br';
import dayjs from 'dayjs';

import 'bootstrap/dist/css/bootstrap.min.css';
import 'antd/dist/reset.css'; // Para Ant Design v5

import { AuthProvider } from './components/Login/AuthContext';
import LoginComponent from './components/Login/LoginComponent';
import { PrivateRoute } from './components/Login/PrivateRoute';
import MainLayout from './components/Main/MainLayout';
import DashComponent from './components/Main/DashComponent';
import CompanysComponent from './components/Settings/CompanysComponent';
import UsersComponent from './components/Settings/UsersComponent';
import ConversationsComponent from './components/Stock/ConversationsComponent';
import ItemComponent from './components/Stock/ItemComponent';
import ImportEstoqueGComComponent from './components/GComs/ImportGComComponent';
import ListStockBalanceComponent from './components/Stock/ListStockBalanceComponent';
import ListCriticalItemsComponent from './components/Stock/ListCriticalItemsComponent';
import ListDatesItemBalanceComponent from './components/Stock/ListDatesItemBalanceComponent';
import InventoryComponent from './components/Inventorys/InventoryComponent';
import PlacesInventoryComponent from './components/Inventorys/PlacesInventoryComponent';
import ConferenceComponent from './components/Inventorys/ConferenceComponent';
import ItemConfComponent from './components/Inventorys/ItemConfComponent';
import ImportInvoicesComponent from './components/Receipts/ImportInvoicesComponent';
import UnitsComponent from './components/Stock/UnitComponent';
import Email from './components/Main/Email';
import ProfilesComponent from './components/Profile/ProfilesComponent';
import RecoverComponent from './components/Login/RecoverComponent';
import PasswordsComponent from './components/Login/PasswordsComponent';
import Teste from './components/Teste';
import ShoppingComponent from './components/Purchase/ShoppingComponent';
import SafetyStockComponent from './components/Stock/SafetyStockComponent';
import ScheduleComponent from './components/Schedule/ScheduleComponent';
import DraftScheduleComponent from './components/Schedule/DraftScheduleComponent';
import TypeEventComponent from './components/Schedule/TypeEventComponent';
import VersionScheduleComponent from './components/Schedule/VersionScheduleComponent';
import DailyExpenseComponent from './components/Schedule/DailyExpenseComponent';
import PermissionsComponent from './components/Settings/PermissionsComponent';
import ImportGComStockInComponent from './components/GComs/ImportGComStockInComponent';

import './App.css';
import ScheduleRuleComponent from './components/Schedule/ScheduleRuleComponent';


// 3. Definir o locale do dayjs globalmente
dayjs.locale('pt-br');

const { RangePicker } = DatePicker

function App() {


  return (

    <>
      
      <ConfigProvider locale={ptBR}>
      
        <BrowserRouter>      

          <AuthProvider>

            <Routes>

              {/* Rotas Protegidas com Sidebar */}
              <Route path="/login" element={<LoginComponent/>} />

              {/* Rotas Protegidas com Sidebar */}
              <Route path="/recover" element={<RecoverComponent/>} />

              {/* http://localhost:5173/password */}
              <Route path="/password/:id" element={<PasswordsComponent/>} />

              {/* http://localhost:5173/companys */}
              <Route path='/email'
                element={<Email/>}/>

              {/* http://localhost:5173/companys */}
              <Route path='/teste'
                element={<Teste/>}/>

              <Route
                path="/"
                element={
                  <PrivateRoute>
                    <MainLayout/>
                  </PrivateRoute>
                }
              >

                <Route index 
                  element={
                    <PrivateRoute>
                      <DashComponent/>
                    </PrivateRoute>
                  }
                  />

                  {/* http://localhost:5173/profiles */}
                  <Route path='/profiles'    
                    element={
                      <PrivateRoute>
                        <ProfilesComponent/>
                      </PrivateRoute>
                    }/>

                  {/* http://localhost:5173/companys */}
                  <Route path='/companys'    
                    element={
                      <PrivateRoute>
                        <CompanysComponent/>
                      </PrivateRoute>
                    }/>

                  {/* http://localhost:5173/users */}
                  <Route path='/users'    
                    element={
                      <PrivateRoute>
                        <UsersComponent/>
                      </PrivateRoute>
                    }/>

                  {/* http://localhost:5173/permissions */}
                  <Route path='/permissions'    
                    element={
                      <PrivateRoute>
                        <PermissionsComponent/>
                      </PrivateRoute>
                    }/>

                  {/* http://localhost:5173/units */}
                  <Route path='/units'    
                    element={
                      <PrivateRoute>
                        <UnitsComponent/>
                      </PrivateRoute>
                    }/>

                  {/* http://localhost:5173/items */}
                  <Route path='/items'    
                    element={
                      <PrivateRoute>
                        <ItemComponent/>
                      </PrivateRoute>
                    }/>

                  {/* http://localhost:5173/conversationsitem */}
                  <Route path='/conversationsitem'    
                    element={
                      <PrivateRoute>
                        <ConversationsComponent/>
                      </PrivateRoute>
                    }/>

                  {/* http://localhost:5173/safetystocks */}
                  <Route path='/safetystocks'    
                    element={
                      <PrivateRoute>
                        <SafetyStockComponent/>
                      </PrivateRoute>
                    }/>

                  {/* http://localhost:5173/estoquegcom */}
                  <Route path='/stockgcom'    
                    element={
                      <PrivateRoute>
                        <ImportEstoqueGComComponent/>
                      </PrivateRoute>
                    }/>

                  {/* http://localhost:5173/estoquegcom */}
                  <Route path='/stockingcom'    
                    element={
                      <PrivateRoute>
                        <ImportGComStockInComponent/>
                      </PrivateRoute>
                    }/>

                  {/* http://localhost:5173/stockbalance */}
                  <Route path='/stockbalance'    
                    element={
                      <PrivateRoute>
                        <ListStockBalanceComponent/>
                      </PrivateRoute>
                    }/>

                  {/* http://localhost:5173/criticalitems */}
                  <Route path='/criticalitems'    
                    element={
                      <PrivateRoute>
                        <ListCriticalItemsComponent/>
                      </PrivateRoute>
                    }/>

                  {/* http://localhost:5173/datesitemsbalance */}
                  <Route path='/datesitemsbalance'    
                    element={
                      <PrivateRoute>
                        <ListDatesItemBalanceComponent/>
                      </PrivateRoute>
                    }/>

                  {/* http://localhost:5173/invoices */}
                  <Route path='/shopping'    
                    element={
                      <PrivateRoute>
                        {<ShoppingComponent/>}
                      </PrivateRoute>
                    }/>
                    
                  {/* http://localhost:5173/inventorys */}
                  <Route path='/inventorys'    
                    element={
                      <PrivateRoute>
                        <InventoryComponent/>
                      </PrivateRoute>
                    }/>

                  {/* http://localhost:5173/placesinventory */}
                  <Route path='/placesinventory'    
                    element={
                      <PrivateRoute>
                        <PlacesInventoryComponent/>
                      </PrivateRoute>
                    }/>

                  {/* http://localhost:5173/conferences */}
                  <Route path='/conferences'    
                    element={
                      <PrivateRoute>
                        <ConferenceComponent/>
                      </PrivateRoute>
                    }/>

                  {/* http://localhost:5173/item-conference */}
                  <Route path='/item-conference/:id'    
                    element={
                      <PrivateRoute>
                        <ItemConfComponent/>
                      </PrivateRoute>
                    }/>

                  {/* http://localhost:5173/invoices */}
                  <Route path='/importarnfe'    
                    element={
                      <PrivateRoute>
                        {/*<ImportInvoicesComponent/> */}
                      </PrivateRoute>
                    }/>

                  {/* http://localhost:5173/schedules */}
                  <Route path='/activeSchedule'    
                    element={
                      <PrivateRoute>
                        {<ScheduleComponent/>}
                      </PrivateRoute>
                    }/>

                  {/* http://localhost:5173/scheduleruleschedule bispo*/}
                  <Route path='/scheduleruleschedule'    
                    element={
                      <PrivateRoute>
                        {<ScheduleRuleComponent/>}
                      </PrivateRoute>
                    }/>
                    

                  {/* http://localhost:5173/draftSchedules */}
                  <Route path='/draftSchedules'    
                    element={
                      <PrivateRoute>
                        {<DraftScheduleComponent/>}
                      </PrivateRoute>
                    }/>                    

                  {/* http://localhost:5173/eventTypes */}
                  <Route path='/typeEvents'    
                    element={
                      <PrivateRoute>
                        {<TypeEventComponent/>}
                      </PrivateRoute>
                    }/>                    

                  {/* http://localhost:5173/versionsSchedule */}
                  <Route path='/versionsSchedule'    
                    element={
                      <PrivateRoute>
                        <VersionScheduleComponent/>
                      </PrivateRoute>
                    }/>                    

                  {/* http://localhost:5173/dailyExpensesSchedule */}
                  <Route path='/dailyExpensesSchedule'    
                    element={
                      <PrivateRoute>
                        <DailyExpenseComponent/>
                      </PrivateRoute>
                    }/>                    

              </Route>
              
            </Routes>

          </AuthProvider>
        
        </BrowserRouter>

      </ConfigProvider>
      
    </>
  )
}

export default App
