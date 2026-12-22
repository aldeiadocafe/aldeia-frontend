import { useEffect, useState } from 'react'
import { ExclamationCircleFilled, SaveOutlined, ScheduleOutlined } from '@ant-design/icons';
import { Table, Button, Form, Spin, Flex, Space, Select, message, Card, Tag, Modal, DatePicker } from 'antd'

import Title from 'antd/es/typography/Title';

import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc'

import { useAuth } from '../Login/AuthContext';
import { getAllUsers } from '../../services/UserService';
import { getAllTypeEvents } from '../../services/TypeEventService';
import { createScheduleRule, getAllSchedulesRules, saveAllRule } from '../../services/ScheduleRuleService';
import { criarRegra, getAllDrafSchedules } from '../../services/DraftScheduleService';

const { RangePicker } = DatePicker

dayjs.extend(utc)

const ScheduleRuleComponent = () => {

    const { user } = useAuth();

    const [allUsers,        setAllUsers]            = useState([])
    const [allTypeEvents,   setAllTypeEvents]       = useState([])
    const [allScheduleRule, setAllScheduleRule]     = useState([])
    const [allDrafSchedules, setAllDrafSchedules]   = useState([])

    const [empresas, setEmpresas]           = useState([])
    const [usuarios, setUsuarios]           = useState([])
    const [scheduleRule, setScheduleRule]   = useState([])
    const [ruleAnterior, setRuleAnterior]   = useState([])

    const [selectedEmpresa, setSelectedEmpresa] = useState(null)
    const [optionEmpresas, setOptionEmpresas]   = useState([])

    const [trabalho, setTrabalho] = useState(null)
    const [folga, setFolga]       = useState(null)

    const [loading,  setLoading]            = useState(false)
    const [modalVisible, setModalVisible]   = useState(false)
    const [modalGeracao, setModalGeracao]   = useState(false)
    const [modalNovaEscala, setModalNovaEscala] = useState(false)

    const [form]        = Form.useForm()
    const [formModal]   = Form.useForm()
    const { Item }      = Form;

    const diasSemana = [
    'Dom','Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb',
    'Dom','Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb',
    ]

    // Gera as chaves dos 14 dias: sem1_segunda, sem1_terca, ..., sem2_domingo
    const gerarChavesDias = () => {
        
        const chaves = [];

        //  for (let semana = 1; semana <= 2; semana++) {
            diasSemana.forEach((dia, index) => {
                chaves.push({
            //        key: `sem${semana}_dia${index}`,
            //        titulo: `${dia} (S${semana})`,
                    key: `dia${index}`,
                    titulo: `${dia}`,
                });
            });
        //  }
        return chaves;
    };

    const listaDias = gerarChavesDias();

    const colunas = [
        {
            title: 'Nome',
            dataIndex: 'nome',
            key: 'nome',
            fixed: 'left',
            width: '15%',
        },
        {
            title: '1a Semana',
            children: listaDias.slice(0, 7).map((dia) => ({
                title: dia.titulo,
                dataIndex: dia.key,
                key: dia.key,
                align: 'center',
        //        width: 115,
                // Torna a célula inteira clicável
                onCell: (record) => {
                    const dadosDia = record[dia.key] || []
                    const valorClique   = dadosDia.tipo
                    const valorCor      = dadosDia.cor

                    return {
                        style: { cursor: 'pointer', 
                                userSelect: 'none',
                                backgroundColor: valorCor
                        },

                        onClick: () => alternarSituacao(record, dia.key, valorClique),
                    }

                },
/*                    ({
                    onClick: () => alternarSituacao(record, dia.key),
                    style: { cursor: 'pointer', 
                            userSelect: 'none',
                            backgroundColor: dia.titulo === 'TRAB' ? `${trabalho.cor}` : `${folga.cor}`
                    },
                }),
*/                                
                render: (valorArray) => (
//                    <Tag color={status === 'TRAB' ? 'blue' : 'volcano'}>
                    <Tag 
                        color={valorArray.cor}>
                        {valorArray.tipo}
                    </Tag>
                ),
                
            })),
        },
        {
            title: '2a Semana',
            children: listaDias.slice(7, 14).map((dia) => ({
                title: dia.titulo,
                dataIndex: dia.key,
                key: dia.key,
                align: 'center',
        //        width: 115,
                // Torna a célula inteira clicável
                onCell: (record) => {
                    const dadosDia = record[dia.key] || []
                    const valorClique   = dadosDia.tipo
                    const valorCor      = dadosDia.cor

                    return {
                        style: { cursor: 'pointer', 
                                userSelect: 'none',
                                backgroundColor: valorCor
                        },

                        onClick: () => alternarSituacao(record, dia.key, valorClique),
                    }

                },
                render: (valorArray) => (
                    <Tag 
                        color={valorArray.cor}>
                        {valorArray.tipo}
                    </Tag>
                ),
            })),
        },
    ];

    // Cria o estado inicial com todos os dias marcados como "TRAB"
    const criarDadosIniciais = (funcionarios, empresa) => {

        return funcionarios.map((func) => {

            const auxID = crypto.randomUUID()

            const registro = { 
                key:                auxID, 
                id:                 auxID, 
                ruleID:             null,
                empresa:            empresa,
                usuarioID:          func._id,
                nome:               func.nome,
                dataDesligamento:   func.dataDesligamento
            };

            listaDias.forEach((dia) => {
                registro[dia.key] = {
                                        tipo: 'TRAB', 
                                        cor: trabalho ? trabalho.cor : 'blue',
                                        tipoID: trabalho ? trabalho._id : null
                                    }
            });

            return registro;
        });

    };

    const carregarDados = async () => {

        setLoading(true)

        setUsuarios([])
        setEmpresas([])
        setScheduleRule([])
        setRuleAnterior([])
        setAllScheduleRule([])
        try {

            if (user.empresas) {

                setEmpresas(user.empresas)
                const options = user.empresas.map(empresa => ({
                    value: empresa._id,
                    label: empresa.nome
                }))

                setOptionEmpresas(options)

                const [profileAllUsers, profileAllTypesEvent, profileAllScheduleRule,profileAllDrafSchedules] = await Promise.allSettled([    // Promise.all( >> Se alguma requeste falhar, o programa para
                   getAllUsers().then( async response => response.data),
                   getAllTypeEvents().then( async response => response.data),
                   getAllSchedulesRules().then( async response => response.data),
                   getAllDrafSchedules().then( async (response) => response.data),
                ])

                const allUsersAux = profileAllUsers?.status === 'fulfilled' ? profileAllUsers.value : null
                const allTypeEventsAux = profileAllTypesEvent?.status === 'fulfilled' ? profileAllTypesEvent.value : null
                const scheduleRuleAux  = profileAllScheduleRule?.status === 'fulfilled' ? profileAllScheduleRule.value : null
                setAllDrafSchedules(profileAllDrafSchedules?.status === 'fulfilled' ? profileAllDrafSchedules.value : null)

                const userAtivo = allUsersAux?.filter(user => user.empresas.length > 0 && 
                                                      user.situacao === 'ATIVO')

                const trabAux = allTypeEventsAux?.find(typeEvent => typeEvent.tipoEvento === 'TRABALHO')                                                      
                setAllUsers(userAtivo)

                setAllTypeEvents(allTypeEventsAux)

                setTrabalho(trabAux)
                setFolga(allTypeEventsAux?.find(typeEvent => typeEvent.tipoEvento === 'FOLGA'))

                // Verificar se as empresas já tem regra
                // Não existindo, criar
                const criarAux = scheduleRuleAux?.map(rule => {

                    const diasFormatados = rule.periodo.slice().reduce((acc, item, index) => {

                        acc[`dia${index}`] = {
                            tipo: item.tipo,
                            cor: item.cor,
                            tipoID: item.tipoID
                        }
                        return acc
                    }, {})

                    return {
                        id:                 rule._id,
                        key:                rule._id,
                        ruleID:             rule._id,
                        empresa:            rule.empresa._id,
                        nome:               rule.usuario?.nome,
                        usuarioID:          rule.usuario?._id,
                        dataDesligamento:   rule.usuario?.dataDesligamento,
                        periodo:            rule.periodo,
                        ...diasFormatados
                    }
                        
                })

                if (criarAux) {

                    const nomeAux = [...criarAux].sort((a,b) => 
                                a.nome.localeCompare(b.nome, 'pt-BR'))
                    setRuleAnterior(nomeAux)
                    setAllScheduleRule(nomeAux)

                } else {
                    
                    // Criamos um Set com os IDs permitidos para deixar a busca muito rápida (O(1))
                    const idsPermitidos = new Set(user.empresas.map((item) => item._id));

                    const criarUsuarios = userAtivo
                            .flatMap(usuario => usuario.empresas
                                .filter(empresa => idsPermitidos.has(empresa._id))
                                .map(empresa => {

                                    const auxID = crypto.randomUUID()

                                    const registro = { 
                                        key:                auxID, 
                                        id:                 auxID,
                                        ruleID:             null,
                                        empresa:            empresa._id,
                                        usuarioID:          usuario._id,
                                        nome:               usuario.nome,
                                        dataDesligamento:   usuario.dataDesligamento
                                    };

                                    listaDias.forEach((dia) => {
                                        registro[dia.key] = {
                                                                tipo:   'TRAB', 
                                                                cor:    trabAux.cor,
                                                                tipoID: trabAux._id
                                                            }
                                    });

                                    return registro

                                })
                            )
                    const nomeAux = [...criarUsuarios].sort((a,b) => 
                                     a.nome.localeCompare(b.nome, 'pt-BR'))

                    setRuleAnterior(nomeAux)
                    setAllScheduleRule(nomeAux)

                }
                    
            }

        } catch (error) {
            message.error('Erro ao carregar dados do servidor.');
            console.error(error);
        } finally {

            setLoading(false);

        }
            
    }

    const handleChangeEmpresa = (value) => {

        const ruleAux = allScheduleRule.filter(emp => emp.empresa === value)

        setScheduleRule(ruleAux)
        setSelectedEmpresa(value);

    }   

    // Alterna o status entre TRAB e FOLGA ao clicar na célula
    const alternarSituacao = (record, chaveDia, valorClique) => { 

        const auxiliar =(prevDados) =>
            prevDados.map((linha) => {
                if (linha.empresa === record.empresa 
                    && linha.nome === record.nome) {

                    const novoStatus =
                        linha[chaveDia].tipo === 'TRAB' ? { tipo:'FOLGA', cor: `${folga.cor}`, tipoID: folga._id}
                                                          : {tipo: 'TRAB', cor: `${trabalho.cor}`, tipoID: trabalho._id};

                    return { ...linha, [chaveDia]: novoStatus };
                }

                return linha;
            }) 

        setAllScheduleRule(auxiliar)            
        setScheduleRule(auxiliar);
    };

    const handleGerar = async (event) => {
        setModalGeracao(true)
    }

    const desabilitarNaoDomingos = (current) => {
        return current && current.day() !== 0
    }

    const confirmarNovaEscala = async(event) => {
        event.preventDefault()
    }

    const confirmaGeracao = async(event) => {

        event.preventDefault()
        setLoading(true)

        try {

            const ruleAux = allScheduleRule.map(rule => {

                const periodoAux = []
                listaDias.forEach((dia) => {

                    //Acrescentar ao Array
                    periodoAux.push({
                        tipo:   rule[dia.key].tipo, 
                        cor:    rule[dia.key].cor, 
                        tipoID: rule[dia.key].tipoID})

                })

                return {
                    ruleID:  rule._id,
                    empresa: rule.empresa,     //ID da Empresa
                    usuario: rule.usuarioID,
                    periodo: periodoAux,
                    usuarioCriacao: user._id,
                    usuarioAlteracao: user._id,
                }
            })

            if (!ruleAux) {
                message.error('Não existe Regra a ser gravada!');
                return;
            }

            await gravarScheduleRule(false)

            //Verifica se tem Draft
            if (allDrafSchedules?.length > 0) {

                Modal.confirm({
                    title: 'Nova Escala em Edição',
                    content: `Já existe uma Nova Escala em Edição. Deseja continuar?`,
                    okText: 'Sim, continuar',
                    cancelText: 'Cancelar',
                    onOk: () => criarNovaEscala()
                })
            } else {
                criarNovaEscala()
            }

        } catch (error) {

            const errorMsg = error.response?.data?.message || error.message || 'Erro no servidor!'
            message.error(errorMsg);

            //message.error('Erro ao salvar usuário')
            console.error(error)

        } finally {
            setLoading(false)
        }

    }

    const criarNovaEscala = async () => {

        setLoading(true)
        try {

            //Criar o Draft
            //Valida os campos do formulário antes de prosseguir
            const values = await formModal.validateFields()
            const periodoSelecionado = values.periodo

            let dtAtual = periodoSelecionado[0].toDate()

/*
            let dtAtual = new Date(periodoSelecionado[0].year(), 
                                    periodoSelecionado[0].month(), 
                                    periodoSelecionado[0].date()); // No JS, os meses vão de 0 a 11
*/

            const datas = []
            while ( dtAtual <= values.periodo[1].toDate()) {

                datas.push(new Date(dtAtual))
                dtAtual.setDate(dtAtual.getDate() + 1)

            }
            
            const dadosSalvar = []            
            allScheduleRule.map(regra => {

                let dia = periodoSelecionado[0].day()   // Zero é Domingo, 1- Segunda
                datas.map(datas => {

                    if (regra.dataDesligamento === undefined
                        || regra.dataDesligamento >= new Date(datas).toISOString().split('T')[0]) 
                    {

                        const chave = `dia${dia}`
                        const dadosAux = {
    //                        ruleID:     regra._id,
                            empresa:    regra.empresa,
                            usuario:    regra.usuarioID,
                            tipoEvento: regra[chave].tipoID,
                            dia:        datas
                        }

                        dadosSalvar.push(dadosAux)
                        
                    }

                    dia += 1
                    if (dia > 13) { dia = 0}

                })

            })

            await criarRegra(dadosSalvar)            
            message.success('Criada Nova Escala!')

            // Fecha o modal e limpa o campo
            setModalGeracao(false);
            formModal.resetFields();
            form.resetFields()

        } catch (error) {

            const errorMsg = error.response?.data?.message || error.message || 'Erro no servidor!'
            message.error(errorMsg);

            //message.error('Erro ao salvar usuário')
            console.error(error)


        } finally {
            setLoading(false)
        }

    }

    const handleSalvar = async (event) => {

        event.preventDefault()

        gravarScheduleRule(true)


    }

    const gravarScheduleRule = async (mensagem) => {

        setLoading(true)
        try {

            let novo = false
            const ruleAux = allScheduleRule.map(rule => {

                const periodoAux = []
                listaDias.forEach((dia) => {

                    //Acrescentar ao Array
                    periodoAux.push({
                        tipo:   rule[dia.key].tipo, 
                        cor:    rule[dia.key].cor, 
                        tipoID: rule[dia.key].tipoID})

                })

                if (rule.ruleID === null) { novo = true }

                return {
                    ruleID:  rule.ruleID,
                    empresa: rule.empresa,     //ID da Empresa
                    usuario: rule.usuarioID,
                    periodo: periodoAux,
                    usuarioCriacao: user._id,
                    usuarioAlteracao: user._id,
                }

            })

            if (!ruleAux) {
              message.error('Não existe Regra a ser gravada!');
              return;
            }

            if (novo) {
                await createScheduleRule(ruleAux)
                if (mensagem)
                    message.success('Regra de Escala criada com sucesso!')            
            } else {
                await saveAllRule(ruleAux)
                if (mensagem)
                    message.success('Regra de Escala atualizada com sucesso!')            
            }
            carregarDados()
            form.resetFields()

        } catch (error) {
            const errorMsg = error.response?.data?.message || error.message || 'Erro no servidor!'
            message.error(errorMsg);

            //message.error('Erro ao salvar usuário')
            console.error(error)

        } finally {
            setLoading(false)
        }


    }    

    const handleCancelar = () => {
        setAllScheduleRule(ruleAnterior)
        setScheduleRule(ruleAnterior.filter(emp => emp.empresa === selectedEmpresa))
    }

    useEffect(() => {
        carregarDados()
    },[]);

  return (
    <div>

        <div style={{ textAlign: 'center' }}>
            <Title level={2}
                style={{ color: 'var(--primary-color)'}}
            >Regras de Escala</Title>
        </div>

        <Spin 
            spinning={loading} 
            size='large' 
            description="Carregando..."
//            fullscreen
            >

            <Form 
                form={form} 
                style={{ width: '100%',
                 }}
                 >

                <Card
                    size='small'
                    style={{
                        marginBottom: '10px',
                        borderColor: '#c36434',
                        boxShadow: '0 2px 8px #d4b8ab',
                        borderRadius: 8,                    
                    }}
                >
                    <Flex 
                        justify='space-between'
                        align='flex-start'
                        style={{ width: '100%',
                                padding: '0px',
                            }}
                        >

                        {/* 1. Bloco invisível à esquerda para equilibrar o alinhamento */}
                        <div style={{ flex: 1,
                         }} >
                            <Form.Item
                                name="listEmpresas"
                                label="Empresa"
                                style={{ marginBottom: '0px', width: '100%' }}
                                rules={[{ required: true, message: 'Por favor escolher uma empresa!' }]}
                            >
                                <Select
                                    showSearch
                                    placeholder="Escolha uma empresa"
                                    optionFilterProp={"label"}
                                    value={selectedEmpresa}
                                    options={optionEmpresas}
                                    onChange={handleChangeEmpresa}
                                    style={{ width: '100%' }}
                                    // Filtro case-insensitive (ignora maiúsculas/minúsculas)
                                    filterOption={(input, option) =>
                                        (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                                    }                            
                                />                        
                            </Form.Item>
                            
                        </div>

                        {/* 3. Botão à Direita */}
                        <div 
                            style={{ flex: 1, 
                                    display: 'flex', 
                                    justifyContent: 'flex-end',
                                    }}>

                            <Space>
                                <Button
                                    className="ocultar-objetos"
                                    onClick={handleCancelar}
                                >
                                    Cancelar
                                </Button>
                                <Button 
                                    type='primary'
                                    className="ocultar-objetos"
                                    onClick={handleSalvar}
                                    icon={<SaveOutlined />}
                                    >
                                        Salvar
                                </Button>
                                <Button 
                                    type='primary'
                                    className="ocultar-objetos"
                                    style={{ backgroundColor: '#52c41a', borderColor: '#52c41a' }}
                                    icon={<ScheduleOutlined />}
                                    onClick={handleGerar}
                                    >
                                        Gerar
                                </Button>
                            </Space>
                        </div>            
                    </Flex>
                </Card>
                <Card
                    size='small'
                    style={{
                        marginBottom: '10px',
                        borderColor: '#c36434',
                        boxShadow: '0 2px 8px #d4b8ab',
                        borderRadius: 8,                    
                    }}                    
                >

                    <Table
                        dataSource={scheduleRule}
                        columns={colunas}
                        size="small"
                        tableLayout="fixed"
                        pagination={false}
                        bordered
                //        scroll={{ x: 'max-content' }}
                        scroll={{ x: '100%' }}
                        style={{ width: '100%' }}
                        rowKey={(record) => record.id}
                    />

                </Card>
            </Form>

            {/* 5. Modal de Confirmação do Ant Design */}
            <Modal
                title="Confirmar Geração de Nova Escala"
                open={modalGeracao}
                //onOk={() => form.submit()}
                onOk={confirmaGeracao}
                onCancel={() => setModalGeracao(false)}
                okText="Gerar"
                cancelText="Cancelar"
                confirmLoading={loading}
                destroyOnHidden
    //              okButtonProps={{ danger: true }} // Deixa o botão de confirmação vermelho
            >
                <Form
                    form={formModal}
                    name='form_modal'
                    layout='vertical'
                >                    

                    <br/>

                    <Item
                        name="periodo"
                        label="Período Geração"
                        rules={[
                            {
                                required: true,
                                message: "Informar período para geração da Nova Escala"
                            }
                        ]}
                    >

                        <RangePicker
                            format="DD/MM/YYYY"
                        />

                    </Item>
{/*                    
                    <Item
                        name="dataDomingo"
                        label="Data Inicial"
                        rules={[
                            { required: true, message: 'Por favor, selecione um domingo.' },
                            
                            {
                                // Dupla validação: garante que o usuário não burle digitando manualmente
                                validator: (_, value) => {

                                    if (value && value.day() !== 0) {
                                        return Promise.reject(new Error('A data informada deve ser um domingo!'));
                                    }                                    
                                    return Promise.resolve();
                                },
                            }
                                
                        ]}
                    >
                        
                        <DatePicker
                            format="DD/MM/YYYY"
                            style={{ width: '100%'}}
                            placeholder='Selecione um domingo'
                            disabledDate={desabilitarNaoDomingos}
                        />

                    </Item>
*/}
                    <p>Tem certeza que deseja <strong>Gerar Nova Escala</strong>?</p>
                    <p>Esta ação não poderá ser desfeita.</p>

                </Form>
            </Modal>

            <Modal
                title="Nova Escala"
                open={modalNovaEscala}
                onOk={confirmarNovaEscala}
                onCancel={() => setModalNovaEscala(false)}
                okText="OK"
                cancelText="Cancelar"
    //              okButtonProps={{ danger: true }} // Deixa o botão de confirmação vermelho
            >
                <br/>
                <p>Existe uma <strong>Nova Escala em Edição</strong>. Deseja continuar?</p>
                <p>Esta ação não poderá ser desfeita.</p>
            </Modal>

        </Spin>

    </div>

  )
}

export default ScheduleRuleComponent