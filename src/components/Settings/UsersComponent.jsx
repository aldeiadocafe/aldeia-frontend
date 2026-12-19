import { useEffect, useState } from 'react'
import { AppstoreAddOutlined, CheckOutlined, CheckSquareOutlined, DeleteOutlined, EditOutlined, EyeInvisibleOutlined, EyeOutlined, EyeTwoTone, FileSearchOutlined, IdcardOutlined, LockOutlined, SearchOutlined, UserOutlined } from '@ant-design/icons';
import { Table, Input, Button, Space, Modal, Form, message, Tooltip, Popconfirm, Spin, Select, Row, Col, InputNumber, Checkbox, Tabs, TimePicker, DatePicker} from 'antd'
import { PatternFormat } from 'react-number-format'; // Recomendado: PatternFormat para máscaras fixas
import { cpf, cnpj } from 'cpf-cnpj-validator';

import Title from 'antd/es/typography/Title';

import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc'
import { createUser, deleteUser, getAllUsers, updateUser } from '../../services/UserService';
import { getAllCompanys } from '../../services/CompanyService';
import { useAuth } from '../Login/AuthContext';
import { normalizarTexto } from '../../Funcoes/Utils';

dayjs.extend(utc)

const UsersComponent = () => {

    const { user } = useAuth();

    const [usuarios, setUsuarios] = useState([])
    const [empresas, setEmpresas] = useState([])
    const [loading,  setLoading]  = useState(false)

    const [usuarioDelete,   setUsuarioDelete] = useState([])

    const [activeTab,       setActiveTab]       = useState('sistema');
    const [valeRefeicao,    setValeRefeicao]    = useState(0)
    const [valeTransporte,  setValeTransporte]  = useState(0)
    const [cartaoOnibus,    setCartaoOnibus]    = useState('')

    const [modalManutencao, setModalVisible] = useState(false)
    const [deleteModal,  setDeleteModal]  = useState(false)
    const [editingUser,  setEditingUser]  = useState(null)

    const [searchText,      setSearchText]      = useState('');
    const [SelectedRowKeys, setSelectedRowKeys] = useState();

    const [form] = Form.useForm()
    const { Item }  = Form;

    // Formata o número para o padrão pt-BR (ex: 1.234,56)
    const brazilianFormatter = (num) => {
        if (num === undefined || num === null || num === '') return '';
        return new Intl.NumberFormat('pt-BR', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
            }).format(num);
    };

    const formatter = new Intl.NumberFormat('pt-BR', {
        style: 'decimal',
        minimumFractionDigits: 3,
    });

    // Converte a string formatada de volta para número limpo (float)
    const brazilianParser = (str) => {
        if (!str) return '';
            // Remove tudo que não for dígito, vírgula ou sinal de menos
            const cleaned = str.replace(/[^\d,-]/g, '').replace(',', '.');
            const parsed = parseFloat(cleaned);
            return isNaN(parsed) ? '' : parsed;
    };

      // Observa o valor do campo de horário de trabalho em tempo real
    const horarioTrabalho = Form.useWatch('horarioTrabalho', form);
      
    // Exemplo: Limitar para 4 linhas (4 * 32px = 128px)
    const limitHeight = 4 * 32; 

    // Definição das Abas
    const abas = [
        {
            key: 'sistema',
            label: (
                <span>
                    <UserOutlined /> Sistema
                </span>
            ),
            forceRender: true, // Mantém os campos montados no DOM mesmo quando a aba está oculta
            children: (     
                <div>
                    <Row gutter={16}>
                        <Item
                            name={"_id"}
                            style={{ display: 'none'}}
                        >
                            <Input />
                        </Item>
                        <Col span={12}>
                            <Item
                                name="nome"
                                label="Nome Completo"
                                rules={[{ required: true, message: 'Informe o nome completo' }]}
                            >
                                <Input 
                                    placeholder="Ex: João da Silva" 
                                    style={{ textTransform: 'uppercase' }}
                                    />
                            </Item>
                        </Col>
                        <Col span={12}>
                            <Item
                                name="email"
                                label="E-mail"
                                rules={[
                                    { required: true, message: 'Informe o e-mail' },
                                    { type: 'email', message: 'E-mail inválido' },
                                ]}
                            >
                                <Input 
                                    style={{ textTransform: 'uppercase' }}
                                    placeholder="joao.silva@empresa.com.br" />
                            </Item>
                        </Col>
                    </Row>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Item
                                name="login"
                                label="Usuário (Login)"
                                rules={[{ required: true, message: 'Informe o login' }]}
                            >
                            <Input 
                                style={{ textTransform: 'uppercase' }}
                                placeholder="joao.silva" 
                                />
                            </Item>
                        </Col>
                        <Col span={12}>
                            <Item
                                name="senha"
                                label="Senha"
                                rules={[{ required: true, message: 'Informe a senha' }, { min: 3, message: 'Mínimo 3 caracteres' }]}
                            >
                            <Input.Password 
                                prefix={<LockOutlined />} 
                                allowClear                    
                                placeholder="******" />
                            </Item>
                        </Col>
                    </Row>
                    <Row gutter={16}>
                        <Col span={6}>
                            <Item
                                name={"situacao"}
                                label="Situação"
                                rules={[{required: true, message: 'Selecionar Situação'}]}
                                >
                                <Select
                                    placeholder="Selecionar uma situação"
                                    allowClear  //Permite limpar seleção
                                >
                                    <Option value="ATIVO">ATIVO</Option>
                                    <Option value="OBSOLETO">OBSOLETO</Option>
                                </Select>
                            </Item>
                        </Col>
                        <Col span={4}>
                            <Item
                                name="visualizarEscalas"                                    
                                valuePropName='checked'
                                label="Visualizar"
                            >
                                <Checkbox
                                >
                                    Escalas 
                                </Checkbox>
                            </Item>
                        </Col>
                        <Col span={14}>
                            <Item
                                name="empresas"
                                label={"Empresas"}
                                rules={[{required: true, 
                                        message: 'Informar Empresa'}]}
                                >
                                <Select
                                    placeholder="Selecionar Empresa"
                                    optionLabelProp='label'
                                    mode="multiple"
                                    allowClear  //Permite limpar seleção

                                    //Mapeia o array de empresas
                                    options={
                                        empresas.map( emp => ({
                                            value: emp._id,
                                            label: emp.nome
                                        }))
                                    }
                                >
                                </Select>
                            </Item>
                        </Col>
                    </Row>
                </div>
            ),
        },
        {
            key: 'rh',
            label: (
                <span>
                <IdcardOutlined /> Dados de RH
                </span>
            ),
            forceRender: true, // Essencial para validar e enviar dados desta aba
            children: (     
                <div>
                    <Row gutter={16}>
                        <Col span={6}>
                            <Item
                                name="dataDesligamento"
                                label="Desligamento"
                            >
                            <DatePicker 
                                format={"DD/MM/YYYY"}
                                placeholder='Desligamento'
                            />
                            </Item>
                        </Col>
                        <Col span={9}>
                            <Item
                                name="horarioTrabalho"
                                label="Jornada de Trabalho"
                                // Dispara a revalidação do intervalo se o horário de trabalho mudar
                                rules={[
                                    {
                                    validator: async (_, value) => {
                                        if (value && value[0].isSame(value[1], 'minute')) {
                                            return Promise.reject(
                                                new Error('O fim do expediente deve ser diferente do início.')
                                            );
                                        }
                                        return Promise.resolve();
                                    },
                                    },
                                ]}
                            >
                            <TimePicker.RangePicker
                                format="HH:mm"
                                placeholder={['Início', 'Fim']}
                                style={{ width: '100%' }}
                                minuteStep={10} // Opcional: pula de 5 em 5 minutos
                                onChange={(val) => {

                                    if (!val) {
                                        form.setFieldsValue({horarioIntervalo: null})
                                    } else {
                                        // Força a validação do campo de intervalo sempre que o trabalho for alterado
                                        if (form.getFieldValue('horarioIntervalo')) {
                                            form.validateFields(['horarioIntervalo']);
                                        }
                                    }
                                }}
                            />                                          
                            </Item>
                        </Col>
                        <Col span={9}>
                            <Item
                                name="horarioIntervalo"
                                label="Horário de Intervalo"
                                dependencies={['horarioTrabalho']}
                                // Mostra o asterisco visual de obrigatório dinamicamente
                                required={Boolean(horarioTrabalho && horarioTrabalho.length === 2)}
                                rules={[
                                    ({ getFieldValue }) => ({
                                    validator(_, intervalo) {
                                        const trabalho = getFieldValue('horarioTrabalho');

                                        // Se não informou intervalo, passa na validação
                                        if (!trabalho || trabalho.length < 2) {
                                            return Promise.resolve();
                                        }

                                        // Se Horário de trabalho FOI informado, o intervalo é obrigatório
                                        if (!intervalo || intervalo.length < 2) {
                                            return Promise.reject(
                                                new Error('Informe o horário de intervalo para este turno.')
                                            );
                                        }

                                        const [inicioInt, fimInt] = intervalo;

                                        if (inicioInt.isAfter(fimInt) || inicioInt.isSame(fimInt, 'minute')) {
                                            return Promise.reject(
                                                new Error('O fim do intervalo deve ser maior que o início.')
                                            );
                                        }

                                        // Caso o usuário tenha informado o horário de trabalho, valida os limites
                                        if (trabalho && trabalho.length === 2) {
                                            const [inicioTrab, fimTrab] = trabalho;

                                            // Normaliza apenas horas e minutos para evitar bugs com datas diferentes no Dayjs
                                            const getMinutos = (t) => t.hour() * 60 + t.minute();

                                            const minInicioTrab = getMinutos(inicioTrab);
                                            const minFimTrab = getMinutos(fimTrab);
                                            const minInicioInt = getMinutos(inicioInt);
                                            const minFimInt = getMinutos(fimInt);

                                            if (minInicioInt < minInicioTrab || minFimInt > minFimTrab) {
                                                return Promise.reject(
                                                new Error(
                                                    `O intervalo deve estar entre ${inicioTrab.format('HH:mm')} e ${fimTrab.format('HH:mm')}.`
                                                )
                                                );
                                            }
                                        }

                                        return Promise.resolve();
                                    },
                                    }),
                                ]}

                            >
                            <TimePicker.RangePicker
                                format="HH:mm"
                                placeholder={['Início', 'Fim']}
                                style={{ width: '100%' }}
                                minuteStep={10} // Opcional: pula de 5 em 5 minutos
                                disabled={!horarioTrabalho}
                            />                                          
                            </Item>
                        </Col>
                    </Row>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Item
                                name="valeRefeicao"
                                label="Vale Refeição"
                            >
                                <InputNumber
                                    prefix="R$"
                                    style={{ width: '100%' }}
                                    step={0.01}                                    
                                    value={valeRefeicao}
                                    formatter={brazilianFormatter}
                                    parser={brazilianParser}
                                    onChange={(val) => setValeRefeicao(val)}
                                />
                            </Item>
                        </Col>

                        <Col span={12}>
                            <Item
                                name="valeTransporte"
                                label="Vale Transporte"
                            >
                                <InputNumber
                                    prefix="R$"
                                    style={{ width: '100%' }}
                                    step={0.01}                                    
                                    value={valeTransporte}
                                    formatter={brazilianFormatter}
                                    parser={brazilianParser}
                                    onChange={(val) => setValeTransporte(val)}
                                />
                            </Item>
                        </Col>
                    </Row>
                    <Row gutter={16}>
                        <Col span={15}>
                            <Item
                                name="cartaoOnibus"
                                label="Cartão Ônibus"
                            >
                                <Input 
                                    placeholder="Número do cartão de Ônibus" 
                                    style={{ textTransform: 'uppercase' }}
                                    />
                            </Item>
                        </Col>
                    </Row>
                </div>           
            ),
        },
    ];



    const handleSearch = (selectedKeys, confirm, dataIndex) => {
        confirm();
        setSearchText(selectedKeys[0]);
        // Note: The actual data filtering happens internally via the 'onFilter' prop, 
        // but you can manage a state here if needed for other components.
    };

    const handleReset = (clearFilters, confirm) => {
        clearFilters();
        setSearchText({});
        confirm();
    };

    const getColumnSearchProps = (dataIndex) => ({
        filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters}) => (
        <div style={{ padding: 8 }}>
            <Input
            placeholder={`Procurar ${dataIndex}`}
            value={selectedKeys[0]}
            onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value.toUpperCase()] : [])}
            onPressEnter={() => handleSearch(selectedKeys, confirm, dataIndex)}
            style={{ marginBottom: 8, display: 'block' }}
            />
            <Space>
            <Button
                type="primary"
                onClick={() => handleSearch(selectedKeys, confirm, dataIndex)}
                icon={<FileSearchOutlined />}
                size="small"
                style={{ width: 90 }}
            >
                Procurar
            </Button>
            <Button
                onClick={() => handleReset(clearFilters, confirm)}
                size="small"
                style={{ width: 90 }}
            >
                Limpar
            </Button>
            </Space>
        </div>
        ),
        filterIcon: (filtered) => (
        <SearchOutlined style={{ color: filtered ? '#1890ff' : undefined }} />
        ),
        onFilter: (value, record) => 
        normalizarTexto(record[dataIndex].toString().toUpperCase()).includes(normalizarTexto(value.toUpperCase())),
    });

    const colunas = 
    [
        {
            title: 'Ação',
            key: 'action',
            width: 50,
            align: 'center',
            render: (text, record) => (
                <Space size="small">

                    <Tooltip title="Editar">
                        <Button
                            type="primary"
                            shape='circle'
                            className={'rotate-icon'}
                            icon={<EditOutlined rotate={0} />}
                            onClick={() => btnEditar(record)}
                        />
                    </Tooltip>
                    <Tooltip title="Eliminar">                        
                        <Button
                            type="primary"
                            danger
                            shape='circle'
                            className={'rotate-icon'}
                            icon={<DeleteOutlined rotate={0} />}
                            onClick={() => btnEliminar(record)}
                        />
                    </Tooltip>       

                </Space>
            ),
        },        
        {
            title:      "Login",
            dataIndex:  "login",
            key:        "login",
            width: 15,
            sorter: (a, b) => a.login.localeCompare(b.login),
            showSorterTooltip: { target: 'sorter-icon' }, 
            ...getColumnSearchProps('login'),
            ellipsis: true,
        },
        {
            title:      "Nome",
            dataIndex:  "nome",
            key:        "nome",
            width: 30,
            sorter: (a, b) => a.nome.localeCompare(b.nome),
            showSorterTooltip: { target: 'sorter-icon' }, 
            ...getColumnSearchProps('nome'),
            ellipsis: true,
        },
/*        
        {
            title:      "E-mail",
            dataIndex:  "email",
            key:        "email",
            width: 20,
            sorter: (a, b) => a.email.localeCompare(b.email),
            showSorterTooltip: { target: 'sorter-icon' }, 
            ...getColumnSearchProps('email'),
            ellipsis: true,
        },        
        {
            title:      "Telefone",
            dataIndex:  "telefone",
            key:        "telefone",
            width: 10,
            sorter: (a, b) => a.telefone.localeCompare(b.telefone),
            showSorterTooltip: { target: 'sorter-icon' }, 
            ...getColumnSearchProps('telefone'),
            ellipsis: true,
        },
*/        
        {
            title:      "Situação",
            dataIndex:  "situacao",
            key:        "situacao",
            width: 10,
            sorter: (a, b) => a.situacao.localeCompare(b.situacao),
            showSorterTooltip: { target: 'sorter-icon' }, 
            ...getColumnSearchProps('situacao'),
            ellipsis: true,
        },        
        {
            title:      "Trabalho",
            dataIndex:  "horarioTrabalho",
            key:        "horarioTrabalho",
            width: 10,
            sorter: (a, b) => a.horarioTrabalho.localeCompare(b.horarioTrabalho),
            showSorterTooltip: { target: 'sorter-icon' }, 
            ...getColumnSearchProps('horarioTrabalho'),
            ellipsis: true,
            render: (range) => {

                // Verifica se o array existe e possui os dois valores preenchidos
                if (!range || !range[0] || !range[1]) return '-';
                
                    return `${range[0]} - ${range[1]}`;

            },
        },
        {
            title:      "Intervalo",
            dataIndex:  "horarioIntervalo",
            key:        "horarioIntervalo",
            width: 10,
            sorter: (a, b) => a.horarioIntervalo.localeCompare(b.horarioIntervalo),
            showSorterTooltip: { target: 'sorter-icon' }, 
            ...getColumnSearchProps('horarioIntervalo'),
            ellipsis: true,
            render: (range) => {

                // Verifica se o array existe e possui os dois valores preenchidos
                if (!range || !range[0] || !range[1]) return '-';
                
                    return `${range[0]} - ${range[1]}`;

            },
        },
        {
            dataIndex:  "valeTransporte",
            title:      "Transporte",
            align: 'right',
            width: 3,
            render: (value) => value ? formatter.format(value) : "0,00"
        },
        {
            dataIndex:  "valeRefeicao",
            title:      "Refeição",
            align: 'right',
            width: 3,
            render: (value) => value ? formatter.format(value) : "0,00"
        },
        {
            dataIndex:  "dataDesligamento",
            title:      "Desligamento",
            sorter: (a, b) => new Date(a.dataDesligamento).getTime() - new Date(b.dataDesligamento).getTime(),
            // Optional: set a default sort order
            defaultSortOrder: 'descend', 
            showSorterTooltip: { target: 'sorter-icon' }, 
            ellipsis: true,
            render: (text) => text ? dayjs.utc(text).format('DD/MM/YYYY') : "",

        },
        
    ]

    const btnEliminar = (record) => {

        setUsuarioDelete([])

        if(record) {

            setDeleteModal(true);
            setUsuarioDelete(record)
            
/*
            form.setFieldsValue({
                _id:                record._id,
                email:              record.email.toUpperCase(),
                nome:               record.nome.toUpperCase(),
                login:              record.login.toUpperCase(),
                senha:              record.senha,
                telefone:           record.telefone,
                situacao:           record.situacao,
                valeTransporte:     record.valeTransporte,
                valeRefeicao:       record.valeRefeicao,
                visualizarEscalas:  record.visualizarEscalas,
                empresas:           record.empresas
                                    ? record.empresas.map(empresa => empresa._id)
                                    : null
            })
*/                                    
        }
    }

    const btnEditar = (record = null) => {

        setEditingUser(record)
        if (record) {

            setActiveTab('sistema')
            form.resetFields()

            //Preenche o formulário com os dados
            form.setFieldsValue({
                _id:                record._id,
                email:              record.email.toUpperCase(),
                nome:               record.nome.toUpperCase(),
                login:              record.login.toUpperCase(),
                senha:              record.senha,
                telefone:           record.telefone,
                situacao:           record.situacao,
                valeTransporte:     record.valeTransporte,
                valeRefeicao:       record.valeRefeicao,
                dataDesligamento:   record.dataDesligamento ? dayjs.utc(record.dataDesligamento) : null,
                cartaoOnibus:       record.cartaoOnibus,
                visualizarEscalas:  record.visualizarEscalas,
                empresas:           record.empresas
                                    ? record.empresas.map(empresa => empresa._id)
                                    : null
            })

            if (record.horarioTrabalho && record.horarioTrabalho.length > 0) {
                form.setFieldsValue({horarioTrabalho: [dayjs(record.horarioTrabalho[0], "HH:mm"),
                                                     dayjs(record.horarioTrabalho[1], "HH:mm")]})
            }

            if (record.horarioIntervalo && record.horarioIntervalo.length > 0) {
                form.setFieldsValue({horarioIntervalo: [dayjs(record.horarioIntervalo[0], "HH:mm"),
                                                     dayjs(record.horarioIntervalo[1], "HH:mm")]})
            }

        } else {
            //Limpa o formulario
            form.resetFields()
        }

        setModalVisible(true)
    }

    //Salvar
    const handleSave = async (values) => {

        const [iniTrabalho,  fimTrabalho]  = values.horarioTrabalho  || []
        const [iniIntervalo, fimIntervalo] = values.horarioIntervalo || []

        const usuarioAnt = usuarios.find(item => item._id === values._id)
        let senhaAux
        let usuario

        if (usuarioAnt) {

            
            if (usuarioAnt.senha === values.senha) senhaAux = values.senha

        }

        if (senhaAux) {

            usuario = {
                _id:                values._id,
                email:              values.email.toUpperCase(),
                nome:               values.nome.toUpperCase(),
                login:              values.login.toUpperCase(),
                telefone:           values.telefone ? values.telefone.replace(/\D/g, '') : "",
                horarioTrabalho:    iniTrabalho != undefined  ? 
                                        [iniTrabalho.format('HH:mm'),
                                         fimTrabalho.format('HH:mm')] : [],
                horarioIntervalo:   iniIntervalo != undefined  ? 
                                        [iniIntervalo.format('HH:mm'),
                                         fimIntervalo.format('HH:mm')] : [],
                valeTransporte:     values.valeTransporte,
                valeRefeicao:       values.valeRefeicao,
                dataDesligamento:   dayjs.utc(values.dataDesligamento),
                cartaoOnibus:       values.cartaoOnibus,
                visualizarEscalas:  values.visualizarEscalas,
                empresas:           values.empresas,
                situacao:           values.situacao,
                usuarioCriacao:     user ? user._id : null,
                usuarioAlteracao:   user ? user._id : null,
            };

        } else {

            usuario = {
                _id:                values._id,
                email:              values.email.toUpperCase(),
                nome:               values.nome.toUpperCase(),
                login:              values.login.toUpperCase(),
                senha:              values.senha,
                telefone:           values.telefone ? values.telefone.replace(/\D/g, '') : "",
                horarioTrabalho:    iniTrabalho != undefined  ? 
                                        [iniTrabalho.format('HH:mm'),
                                         fimTrabalho.format('HH:mm')] : [],
                horarioIntervalo:   iniIntervalo != undefined  ? 
                                        [iniIntervalo.format('HH:mm'),
                                         fimIntervalo.format('HH:mm')] : [],
                valeTransporte:     values.valeTransporte,
                valeRefeicao:       values.valeRefeicao,
                dataDesligamento:   dayjs.utc(values.dataDesligamento),
                cartaoOnibus:       values.cartaoOnibus,
                visualizarEscalas:  values.visualizarEscalas,
                empresas:           values.empresas,
                situacao:           values.situacao,
                usuarioCriacao:     user ? user._id : null,
                usuarioAlteracao:   user ? user._id : null,
            };

        }

        try {
            if (editingUser) {

                await updateUser(values._id, usuario)
                message.success('Registro atualizado com sucesso!')

            } else {

                await createUser(usuario)
                message.success('Registro criado com sucesso!')

            }
            setModalVisible(false)
            form.resetFields()
            carregarDados()

        } catch (error) {

            const errorMsg = error.response?.data?.message || error.message || 'Erro no servidor!'
            message.error(errorMsg);

            //message.error('Erro ao salvar usuário')
            console.error(error)
        }
            
    }

    const confirmarEliminar = async () => {

        const userID = usuarioDelete._id
        if (userID) {

            try {
                await deleteUser(userID)
                message.success('Registro eliminado com sucesso!')
                setDeleteModal(false)
                carregarDados()
            } catch (error) {
                message.error('Erro ao excluir usuário')
                console.error(error)
            }

        }
    }

    const carregarDados = async () => {

        // Detecta o tipo de conexão (padrão é 5 segundos, mas vira 15 segundos se for 3G/2G)
        const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;        
        const isSlow = connection && (connection.effectiveType === '2g' || connection.effectiveType === '3g');
        const timeoutDuration = isSlow ? 30000 : 3000; 

        setLoading(true)
        setActiveTab('sistema')
        try {

            const [resUsuarios, resEmpresas] = await Promise.all([
                getAllUsers(),
                getAllCompanys()
            ])

            setUsuarios(resUsuarios.data)
            setEmpresas(resEmpresas.data)

            // O setTimeout deve envolver APENAS o fechamento do loading
            // para dar tempo do React processar a mudança de estado dos dados
            setTimeout(() => {
              setLoading(false);
            }, timeoutDuration); // Pequeno delay para garantir a renderização

        } catch (error) {
            //message.error('Erro ao carregar dados do servidor.');
            console.error(error);
        } finally {

            setSelectedRowKeys([]);
            setLoading(false);

        }
    }

    const handleModalManutencao = () => {
        form.submit()
    }

    useEffect(() => {

        carregarDados()
/*        
        const carregar = async () => {
            setLoading(true)
            setActiveTab('sistema')
            try {

                const [resUsuarios, resEmpresas] = await Promise.all([
                    getAllUsers(),
                    getAllCompanys()
                ])

                setUsuarios(resUsuarios.data)
                setEmpresas(resEmpresas.data)

            } catch (error) {
                //message.error('Erro ao carregar dados do servidor.');
                console.error(error);
            } finally {

                setSelectedRowKeys([]);
                setLoading(false);

            }

        }
        carregar()
*/        
    },[]);

    useEffect(() => {

        const handleKeyDown = (event) => {
            if (event.key === 'Enter' && modalManutencao) {
                event.preventDefault()
                handleModalManutencao()

            }
        }

        window.addEventListener('keydown', handleKeyDown)

        //Limpar o evento quando o componente desmonta ou modal fecha
        return () => {
            window.removeEventListener('keydown', handleKeyDown)
        }

    }, [modalManutencao])


  return (
    <div>

        <div style={{ textAlign: 'center' }}>
            <Title level={2}
                style={{ color: 'var(--primary-color)'}}
            >Usuário</Title>
        </div>

        <Spin 
            spinning={loading} 
            size='large' 
            description="Carregando..."
//            fullscreen
            >

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button 
                    type='primary'
                    icon={<AppstoreAddOutlined />}
                    onClick={() => btnEditar()}
                    >
                        Cadastrar
                </Button>
                <br></br>
                <br></br>
            </div>

            <Table
                columns={colunas}
                dataSource={usuarios}      
                showSorterTooltip={true}
                size={'small'}
                tableLayout='auto'
                sticky                  //Fixa o Header
                scroll={{ y: 'calc(80vh - 90px)',
                          x: 'max-content'}}                
                rowKey={(record) => record._id}
                pagination={false}
                loading={false}
            />

            {/* Modal de Form */}
            <Modal
                title={ "Manutenção Usuário"}
                open={modalManutencao}
                centered
                width={700}
                styles={{
                body: {
                    overflow: 'hidden', // Garante que não apareça barra de rolagem interna
                    paddingTop: 8,
                },
                }}                
                onCancel={() => setModalVisible(false)}        
                onOk={handleModalManutencao} // Dispara o onFinish do Form
            >        
                <Form
                    form={form}
                    layout='vertical'
                    onFinish={handleSave}
                    initialValues={{
                        situacao: 'ATIVO',
                        visualizarEscalas: false,
                        dataDesligamento: undefined
                    }}
                    >                        
                    <Tabs 
                        activeKey={activeTab}
                        onChange={setActiveTab}
                        defaultActiveKey="sistema" 
                        items={abas}
                        />
                </Form>

            </Modal>

            {/* Modal de Excluir */}
            <Modal
                title={ "Eliminar Usuário"}
                open={deleteModal}
                onOk={confirmarEliminar}
                onCancel={() => setDeleteModal(false)} 
                okText="Eliminar"
                cancelText="Cancelar"
                okButtonProps={{ danger: true }} // Deixa o botão de confirmação vermelho
            >
                <p>Tem certeza que deseja eliminar o usuário <strong>{usuarioDelete.login} - {usuarioDelete.nome}</strong>?</p>
                <p>Esta ação não poderá ser desfeita.</p>
            </Modal>

        </Spin>

    </div>

  )
}

export default UsersComponent