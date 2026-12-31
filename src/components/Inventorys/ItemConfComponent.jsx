import Title from 'antd/es/typography/Title'
import { useEffect, useRef, useState }  from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AutoComplete, Button, Grid, Card, Checkbox,Popconfirm, DatePicker, Form, Input, InputNumber, message, Row, Space, Spin, Table, Modal, Col } from 'antd';
import { CameraOutlined, DeleteOutlined, FileSearchOutlined, SearchOutlined } from '@ant-design/icons';
import BarcodeScannerComponent from "react-qr-barcode-scanner";

import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc'

import { getAllCompanys } from '../../services/CompanyService';
import { getPlacesInventoryById } from '../../services/PlacesInventoryService';
import { getAllItems } from '../../services/ItemService';
import { createCountPlaces, deleteCountPlaces, getAllByPlaces } from '../../services/CountPlacesService';
import { normalizarTexto } from '../../Funcoes/Utils';
import { useAuth } from '../Login/AuthContext';

dayjs.extend(utc)

const { useBreakpoint } = Grid
const { Item } = Form;

const ItemConfComponent = () => {

    const { user } = useAuth(); 

    const screens = useBreakpoint()

    const navigate = useNavigate();

    const {id: placesId} = useParams();

    const [itemId, setItemId] = useState('');
    
    const [dados,           setDados]           = useState([]);
    const [searchText,      setSearchText]      = useState('');
    const [SelectedRowKeys, setSelectedRowKeys] = useState();

    const [formPlaces]       = Form.useForm();
    const [formCountPlaces]  = Form.useForm();

    const [items,  setItems]    = useState([]);

    const [dadosDescricao,  setDadosDescricao]  = useState([]);
    const [optDescricao,    setOptDescricao]    = useState([]);    

    const [codBarra, setCodBarra ]  = useState('')
    const [stopScan, setStopScan]   = useState(false); // Estado para controlar a câmera

    const refDataValidade   = useRef(null);
    const refDescricao      = useRef(null)

    const [startDate, setStartDate] = useState();

    const [loading,         setLoading]         = useState(true);

    const [cardCount,   setCardCount]           = useState(false)

    const [isModalVisible, setIsModalVisible]   = useState(false);

    const [zerar, setZerar] = useState(false)

    const customHeight      = screens.xs ? '355px' : '260px'
    const larguraDescricao  = screens.xs ? '300px' : '370px'

    const formatter = new Intl.NumberFormat('pt-BR', {
        style: 'decimal',
        minimumFractionDigits: 3,
    });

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
//            width: 130,
            align: 'center',
            render: (_, record) => (
                <Space size="small">

                    <Popconfirm
                        title="Deseja realmente Eliminar Contagem?"
                        description="Ao confirmar a contagem será eliminada."
                        onConfirm={() =>  btnEliminar(record)}
                        okText="Sim"
                        cancelText="Não"            
                    >
                        <Button
                            type="primary"
                            danger
                            shape='circle'
                            className={'rotate-icon'}
                            icon={<DeleteOutlined rotate={0} />}
                        />

                    </Popconfirm>
                </Space>
            ),
        },        
        {
            dataIndex:  "_id",
            title:      "ID",
            sorter: (a, b) => a._id.localeCompare(b._id),
            ellipsis: true,
            // Optional: set a default sort order
            defaultSortOrder: 'descend', 

            //Ocultando coluna
//            render: () => null,
//            onHeaderCell: () => ({style: { display: 'none'}}),
//            onCell: () => ({ style: {display: 'none'}})            
        },
        {
            dataIndex:  "descricao",
            title:      "Item",
            sorter: (a, b) => a.descricao.localeCompare(b.descricao),
            showSorterTooltip: { target: 'sorter-icon' }, 
            ...getColumnSearchProps('descricao'),
            ellipsis: true,
            width: '50%',
        },
        {
            dataIndex:  "dataValidade",
            title:      "Dt Validade",
            sorter: (a, b) => new Date(a.dataValidade).getTime() - new Date(b.dataValidade).getTime(),
            // Optional: set a default sort order
            showSorterTooltip: { target: 'sorter-icon' }, 
            ellipsis: true,
            render: (text) => dayjs.utc(text).format('DD/MM/YYYY'),

        },
        {
            dataIndex:  "quantidade",
            title:      "Quantidade",
            align: 'right',
            render: (value) => formatter.format(value)
        },
        {
            dataIndex:  "itCodigo",
            title:      "Código",
            sorter: (a, b) => a.itCodigo.localeCompare(b.itCodigo),
            showSorterTooltip: { target: 'sorter-icon' }, 
            ...getColumnSearchProps('itCodigo'),
            ellipsis: true,
        },
    ]

    //Mostra todas as opções quando o campo é focado
    const onFocusDescricao = () => {
        setOptDescricao(dadosDescricao)
    }

    // onSearch é acionado quando o usuário digita no input
    const onSearchDescricao = (value) => {

        let res = []
        if (!value) {
            res = []
        } else {

            res = items
                .filter((item) =>
                    normalizarTexto(item.descricao).toUpperCase().includes(normalizarTexto(value).toUpperCase())
                )
                .map((item) => ({
                    // 'value' é o que preenche o input quando selecionado
                    value: item.descricao, 
                    // 'label' é o que aparece no dropdown
                    label: (
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span>{item.itCodigo} - {item.descricao}</span>
                        </div>
                    ),
                    _idItem:    item?._id,
                    itCodigo:   item?.itCodigo,
                    unit:       item?.unit,
                    unidade:    item?.unit?.unidade,
                    // Guardamos o id original na opção para uso no onSelect
                    dataId: item?._id, 
            }));
                
        }

        setOptDescricao(res)

    };

    // onSelect é acionado quando o usuário seleciona uma opção do dropdown
    const onSelectDescricao = (value, option) => {

        setItemId(option.id)

        //Atribuir valores para os campos invisiveis
        formCountPlaces.setFieldsValue({
            _idItem:    option._idItem,
            itCodigo:   option.itCodigo,
            unidade:    option.unidade
        })

        if (option._idItem) {
            focusDataValidade()
        }

    }

    /*  Focus no campo */
    const focusDataValidade = () => {
        refDataValidade.current?.focus();
    }
    
    const focusDescricao = () => {
        refDescricao.current?.focus();
    }

    //Gravar
    const onFinishFormItems = async (values) => {

        setLoading(true);

        const countPlaces = {
            placesInventory:    placesId,   
            item:               values._idItem,
            dataValidade:       dayjs.utc(values.dataValidade),
            quantidade:         values.chZerar ? 0 : values.quantidade,
            zerar:              false, //values.chZerar ? true : false,
            usuarioCriacao:     user ? user._id : null,
            usuarioAlteracao:   user ? user._id : null,

        };

        await createCountPlaces(countPlaces).then((response) => {
            
            message.success('Registro criado com sucesso!')

            carregarCount()

            if(!formCountPlaces.getFieldValue('chDescricao')) {
                formCountPlaces.resetFields(['descricao', 'unidade'])
            }

            if(!formCountPlaces.getFieldValue('chDataValidade')) {
                formCountPlaces.resetFields(['dataValidade'])
            }

            setZerar(false)
            formCountPlaces.resetFields(['quantidade', 'chZerar'])

        }).catch((error)=> {
            if (error.response.data.message) {
                message.error(error.response.data.message)
            } else {
                const errorMsg = error.response?.data?.message || error.message || 'Erro no servidor'
                message.error(errorMsg);
            }
        }) 

        setLoading(false);

    }

    const onFinishFailedFormItems = (errorInfo) => {
        // Esta função será chamada se a submissão falhar devido a erros de validação.
        console.log('Falha na validação:', errorInfo);
    };

    const handleVoltar = () => {
        navigate('/conferences')
    }

    const btnEliminar = (value) => {

//        setLoading(true)
        if (value) {

            deleteCountPlaces(value._id).then((response) => {
                message.success('Registro eliminado com sucesso!')
                carregarCount()
            }).catch((error)=> {
                if (error.response.data.message) {
                    message.error(error.response.data.message)
                } else {
                    const errorMsg = error.response?.data?.message || error.message || 'Erro no servidor'
                    message.error(errorMsg);
                }
            });

        }

    }

    const carregarCount = async() => {

        try {

            setLoading(true);        
            setDados([])
            
            await getAllByPlaces(placesId).then((response) => {

                const dados = response.data.map((count) => ({
                    _id:            count._id,
                    descricao:      count.item.descricao,
                    dataValidade:   dayjs.utc(count.dataValidade),
                    quantidade:     count.quantidade,
                    itCodigo:       count.item.itCodigo
                }))

                setDados(dados);

            })

        } catch (error) {
            console.error(error);
        } finally {

            setSelectedRowKeys([]);
            setLoading(false);

        }


    }

    const onClickCamera = () => {

        setCodBarra([])
        setIsModalVisible(true)

    }

    const handleCancel = async () => {             
        setIsModalVisible(false);
    };

    const handleScan = (err, result) => {

        if (result) {
            setIsModalVisible(false);
            setCodBarra(result.text)

        }

    }

    const handleCloseModal = () => {
        if (codBarra.length > 0) {

            formCountPlaces.setFieldsValue({
                descricao: 'COCA COLA',          // Atribuir o valor do campo VALUE
                unidade: 'UN'
            })
            focusDataValidade()

        } else {
            focusDescricao()
        }

    }

    const validateDataValidade = (_, value) => {

        if (!value) return Promise.resolve(); // Permite que a validação de campo obrigatório trate a ausência de valor

        return new Promise((resolve, reject) => {

            //Verifica se a data é anterio a hoje
            if (value.isBefore(dayjs().startOf('day'))) {
    //            return Promise.reject(new Error('A data não pode ser anterior a hoje!'));
                Modal.confirm(
                    {
                        title: 'Data de Validade Vencida',
                        content: 'A data de validade informada é anterior a hoje. Deseja continuar?',
                        onOk: () => { resolve()},
                        onCancel: () => {
                            reject();
//                            formCountPlaces.resetFields(['dataValidade'])
                        }
                    })

            } else {
                resolve();
            }


        })

    }

    const handleChZerar = (value) => {

        setZerar(value.target.checked)

        if (value) {
            formCountPlaces.setFieldsValue({quantidade: null })
        }

    }
    
    const carregarDados = async () => {

        // Detecta o tipo de conexão (padrão é 5 segundos, mas vira 15 segundos se for 3G/2G)
        const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
        const isSlow = connection && (connection.effectiveType === '2g' || connection.effectiveType === '3g');
        const timeoutDuration = isSlow ? 15000 : 3000; 

        try {

            setLoading(true);
            const empresas = await getAllCompanys()
            const place = await getPlacesInventoryById(placesId)

            if (place) {

                const dados = {
                        _id:            place.data._id,
                        local:          place.data.local,
                        inventory:      place.data.inventory,
                        dataInventario: place.data.inventory.dataInventario,
                        situacao:       place.data.situacao,
                        nomeEmpresa:    (empresas ? empresas.data.find(empresa => empresa._id === place.data.inventory.empresa).nome : '')
                    }
                
                formPlaces.setFieldsValue({
                    nomeEmpresa:    dados.nomeEmpresa,
                    dataInventario: dayjs.utc(dados.inventory.dataInventario).format('DD/MM/YYYY') + ' - ' + dados.inventory.descricao,
                    local:          dados.local
                })                                   

                //Carregar Items
                getAllItems().then((response) => {

                    const dados = response.data
                                    .filter( item => item.situacao === 'ATIVO')
                                    .map(item => {

                            return {
                                key:        item._id,
                                _idItem:    item._id,
                                itCodigo:   item.itCodigo,
                                unit:       item.unit,
                                unidade:    item.unit?.unidade,
                                value:      item.descricao,
                                label:      `${item.itCodigo} - ${item.descricao}`
                            }
                    })

                    setDadosDescricao(dados)
                    setOptDescricao(dados)
                    setItems(response.data.filter( item => item.situacao === 'ATIVO'))

                }).catch((error)=> {
                    console.error(error);
                });
                                
                carregarCount()

            }

            // O setTimeout deve envolver APENAS o fechamento do loading
            // para dar tempo do React processar a mudança de estado dos dados
            setTimeout(() => {
              setLoading(false);
            }, timeoutDuration); // Pequeno delay para garantir a renderização
            
        } catch (error) {
            message.error(error);
        } finally {
            setLoading(false);
        }

    }

    useEffect(() => {

        if(placesId){

            carregarDados()

        }

    }, []);    

  return (
    <>        

        <div>

            <Spin 
            spinning={loading} 
            size='large' 
            description="Carregando..."
            >

                <div style={{ textAlign: 'center' }}>
                    <Title level={2}
                        style={{ color: 'var(--primary-color)'}}
                    >Conferência do Item</Title>
                </div>

                {/* Card de Inventário */}
                <Card
                    size='small'
                    style={{
                        marginBottom: '10px',
                        borderColor: '#c36434',
                        boxShadow: '0 2px 8px #d4b8ab',
                        borderRadius: 8,                    
                    }}
                >

                    <Form 
                        form={formPlaces}
                        layout="inline"
                        size='small'
                        style={{ display: 'flex', 
                                justifyContent: 'center', alignItems: 'center' }}
                        >

                        <Row>
                            <Item
                                name={"nomeEmpresa"}
                                label="Empresa"                    
                                style={{ marginRight: '60px'}}
                            >
                                <Input 
                                    readOnly={true}
                                    size='small'
                                    />
                            </Item>
                            <Item
                                name={"dataInventario"}
                                label="Inventário"                    
                                style={{ marginRight: '60px'}}
                            >
                                <Input 
                                    readOnly={true}
                                    size='small'
                                    />
                            </Item>
                        </Row>
                        <Item
                            name={"local"}
                            label="Local"                    
                        >
                            <Input 
                                readOnly={true}
                                size='small'
                                />
                        </Item>

                    </Form>

                </Card>

                {/* Card Item Inventário */}
                <Card
                    size='small'
                    style={{
                        marginBottom: '10px',
                        borderColor: '#c36434',
                        boxShadow: '0 2px 8px #d4b8ab',
                        borderRadius: 8,
                        padding: '0px',
//                        height: customHeight,
        //                height: '310px'
        //                height: 'calc(50vh)' 
                        transition: 'customHeight 0.3s ease' // 3. Adicionar transição suave

                    }}
                >
{/*                    
                    <Button
                        onClick={onClickCamera}
                        icon={<CameraOutlined />}
                        size="small"
                        shape="circle"
                    />
*/}
                    <Form
                        form={formCountPlaces}
                        layout='inline'
                        size='small'
                        onFinish={onFinishFormItems}
                        style={{ gap: '16px'}}
        //                onFinishFailed={onFinishFailedFormItems}
                    >
                        <Item
                            name={"_id"}
                            style={{display: 'none'}}
                        >
                            <Input />
                        </Item>
                        <Item
                            name={"_idItem"}
                            style={{display: 'none'}}
                        >
                            <Input />
                        </Item>
                        <Item
                            name={"itCodigo"}
                            style={{display: 'none'}}
                        >
                            <Input />
                        </Item>

                        <Row gutter={[1, 5]} 
                            style={{ width: '100%'}}>
                            <Col>
                                <Item
                                    name="chDescricao"
                                    valuePropName="checked"
                                >
                                    <Checkbox/>                        
                                </Item>
                            </Col>
                            <Col>
                                <Item
                                    name = "descricao"
                                    label="Descrição"
                                    required
                                    rules={[{required: true, 
                                            message: 'Informar Descrição do Item'}]}
                                >
                                    <AutoComplete
                                        allowClear      // Enable the clear button
        //                                value={valueDescricao}    // Controlled component value
                                        options={optDescricao}   // // O array de sugestões {value, label}
                                        onSelect={onSelectDescricao}
                                        onSearch={onSearchDescricao}
                                        onFocus={onFocusDescricao}
                                        ref={refDescricao}
        //                                onChange={onChangeDescricao}
                                        //onBlur={onBlurDescricao}     // Leave do campo

                                        // --- Props de Comportamento ---
                                        style={{ minWidth: larguraDescricao }}
                                        placeholder="Descrição do Item"
        //                                allowClear // Mostra ícone para limpar o input
        //                                filterOption={false} // Desabilita filtro automático (filtramos no handleSearch)

                                        // --- Customização ---
                                        notFoundContent="Nenhum resultado encontrado"
                                    >
                                    </AutoComplete>                        

                                </Item>
                            </Col>
                            <Col>
                                <Item
                                    name = "unidade"
                                    label="UN"
                                >
                                    <Input 
        //                                readOnly={true}
                                        disabled 
                                        size='small'
                                        style={{ width: 45 }}
                                        />
                                    
                                </Item>
                            </Col>
                        </Row>
                        <Row gutter={[1, 5]}
                            style={{ width: '100%'}}>
                            <Col>
                                <Item
                                    name="chDataValidade"
                                    valuePropName="checked"
                                >
                                    <Checkbox />
                                </Item>
                            </Col>
                            <Col>
                                <Item
                                    name={"dataValidade"}
                                    label="Dt Validade"
                                    validateTrigger={['onBluir']}
                                    rules={[{required: true, 
                                            message: 'Informar Data de Validade'},
                                            {validator: validateDataValidade}
                                            ]}
                                    
                                    >                                
                                        <DatePicker 
                                            placeholder='Dt Validade'
                                            selected={startDate}
                                            ref={refDataValidade}
                                            style={{ width: 140 }}
                                            format={"DD/MM/YYYY"}
                                        />
                                </Item>
                            </Col>
                        </Row>

                        <Row gutter={[1, 5]}
                            style={{ width: '100%'}}>
                            <Col>
                                <Item
                                    name={"quantidade"}
                                    label="Quantidade"
                                    required = {!zerar}
                                    rules={[
                                        {required: !zerar},
                                        {
                                            validator: (_, value) => 
                                                zerar ? Promise.resolve() 
                                                    : value > 0
                                                        ? Promise.resolve()
                                                        : Promise.reject(new Error('A quantidade deve ser maior que zero')),                                    
                                        }
                                        ]}                >
                                    <InputNumber
                                        disabled = {zerar}
                                        style={{ width: 140 }}
                                        step={1}
                                        decimalSeparator=','
                                    >
                                    </InputNumber>

                                </Item>
                            </Col>
                            <Col>
                                <Item
                                    label="Zerar Item?"
                                    name="chZerar"
                                    valuePropName="checked"
                                >
                                    <Checkbox onChange={handleChZerar}/>                        
                                </Item>
                            </Col>

                        </Row>

                        <Row>
                            <Item>
                                <Space>
                                    <Button onClick={handleVoltar}>
                                        Cancelar
                                    </Button>                                
                                    <Button type="primary" htmlType="submit">
                                        Gravar
                                    </Button>
                                    <Checkbox
                                        onChange={()=> {setCardCount(!cardCount)}}
                                    >
                                        Exibir Contagem
                                    </Checkbox>
                                </Space>
                            </Item>
                        </Row>
                    </Form>

                </Card>

                {cardCount && (
                    <Card
                        title="Contagem"
                        style={{
                            marginBottom: '10px',
                            borderColor: '#c36434',
                            boxShadow: '0 2px 8px #d4b8ab',
                            borderRadius: 8,                    
                            height: 'calc(100% - 345px)' 
                        }}
                    >

                        <Table
                            columns={colunas}
                            dataSource={dados}      
                            showSorterTooltip={true}
                            size={'small'}
                            scroll={{ y: 'calc(80vh - 380px)' }}                
                            rowKey={(record) => record._id}
                            pagination={false}
                        />
                    </Card>
                )}

                {/* Código de Barra */}
                <Modal
                    open={isModalVisible}
                    onCancel={handleCancel}
                    afterClose={handleCloseModal}
                    destroyOnHidden={true}
                    footer={null}
                    centered    // Centraliza o modal
                >

                    <div>
                        <Title level={3}
                            style={{ color: 'var(--primary-color)'}}
                        >Ler Código de Barra / QR Code</Title>
                    </div>

                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center'
                        }}
                    >

                        {isModalVisible && (
                            <BarcodeScannerComponent
                                alignItems="center"
                                width={300}
                                height={300}
                                stopStream={stopScan}   // Passa o estado para a prop
                                onUpdate={handleScan}
                            />
                        )}                    
                    </div>

                </Modal>

            </Spin>

        </div>  
        
    </>
  )
}

export default ItemConfComponent
