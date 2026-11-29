import React, { useState } from 'react';
import { Content } from 'antd/es/layout/layout';
import { Avatar, Button, Grid, Layout } from 'antd';
import Sider from 'antd/es/layout/Sider';


import Logo from './Logo';
import MenuList from './MenuList';
import { Outlet, useNavigate } from 'react-router-dom';
import { LogoutOutlined, SettingOutlined, UpOutlined, UserOutlined } from '@ant-design/icons';
import { Dropdown, Space } from 'antd';

import { useAuth } from '../Login/AuthContext';

const { useBreakpoint } = Grid

const MainLayout = () => {

    const { logout } = useAuth()

    const nav = useNavigate()

    const [collapsed, setCollapsed] = useState(true);

    const { user } = useAuth();
    
    const userAgent = navigator.userAgent || navigator.vendor || window.opera;
    // Detecta se é Android
    const isAndroid = /android/i.test(userAgent);
    // Detecta se é Windows (Desktop)
    const isWindows = /windows nt/i.test(userAgent);


    const screens = useBreakpoint()

  // XS < 576px; SM >= 576PX; MD >= 768px; LG >= 992px; XL >= 1200px; XXL >= 1600px
/*
  Tela do Note
    Largura: 	1234px
    Altura:		642px

  Tablet Saka
    Em pé	>> largura:	601px
             Altura:	780px

    Deitado >> Largura: 	1006px
               Altura: 	427px	

  Celular
    Em pé	>> Largura:	384px
             Altura:	630px

    Deitado >>  Largura:  747 px
                Altura:   198 px
*/  

    const customHeight = 
                    isWindows ? '100vh' :
                    (screens.xl ? '100vh' : 
                    screens.xs ? 'calc(100vh - 60px)' :
                    //screens.sm ? 'calc(100vh - 100px)' : 
                        'calc(100vh - 100px)')

    // 1. Defina os itens do menu como um objeto de configuração
    const items = [
        {
            key: '1',
            label: 'Perfil',
            icon: <SettingOutlined />,
        },
        {
            type: 'divider',
        },
        {
            key: '3',
            label: 'Logout',
            icon: <LogoutOutlined />,
            danger: true,
        },
    ];

    // 2. Função de callback para lidar com cliques nos itens
    const onClick = ({ key }) => {
/*
        console.log(`Clicou no item com a chave: ${key}`);
        alert(`Você selecionou o item ${key}`);
*/

        if (key === '1')
            nav('/profiles') 

        if (key === '3')
            handleLogout()

    };


    const handleLogout = async () => {

        console.log('Logout realizado!');

        logout()
/*
        localStorage.removeItem('auth-token');
        sessionStorage.removeItem('auth-token');

        localStorage.removeItem('auth-user');
        sessionStorage.removeItem('auth-user');        
*/
        window.location.href = '/login';

    };

    return (
        <Layout style={{height: customHeight,
//                        overflow: 'hidden'
        }}>
            
            <Sider 
                collapsedWidth='40px'
//                collapsed= {false} //bispo {collapsed} 
                collapsed= {collapsed} 
//                collapsible
                width={230} // Lagura Normal
                trigger={null}
                onMouseLeave={() => setCollapsed(true)}
                onMouseEnter={() => setCollapsed(false)}
                style={{ 
                    background: 'var(--primary-color)' /* Sua cor personalizada */ }}
                >

                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        height: customHeight,
                        padding: '0px',
                        margin: '0px',
                    }}
                >
                    <a href='/'>
                        <div className='sider-logo'>          
                            <Button
                                type='text'
                                className='toogle'
                                onClick={() => setCollapsed(!collapsed)}
                                >
                                <Logo/>
                            </Button>
                        </div>
                    </a>

                    <MenuList
                        defaultSelectedKeys={['1']}
                        mode='inline'
                    />

                    {/* Botão Logout no Rodapé da Sidebar  */}
                    <div style={{ padding: '8px', 
                                  marginTop: 'auto',
                                  color: 'white',}}>

                        <Dropdown
                            menu={{
                                items,
                                onClick,
                            }}
                        // O trigger padrão é 'hover', mas você pode mudar para ['click']
                        //      trigger={['click']} 
                        >
                            <Space>
                                <Avatar shape="square" 
                                    size="small" 
                                    icon={<UserOutlined />} />            
{/*                                {!collapsed && user ? user.nome : ''} */}
                                {!collapsed && user ? user.login : ''}
                            </Space>
                        </Dropdown>
                    </div>
                </div>

            </Sider>

            <Content
                style={{
                    padding: '10px',
//                    height: '100vh',
                    height: '100%',
                    overflow: "auto"
                    }}
                >

                {/* O Outlet renderiza o componente da rota ativa */}
                <Outlet />

            </Content>
        </Layout>
    );
};

export default MainLayout;