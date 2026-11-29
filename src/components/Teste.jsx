import React, { useState } from 'react';
import { Form, Input, Select, Tabs, Button, DatePicker, InputNumber, message, Card, Row, Col } from 'antd';
import { UserOutlined, LockOutlined, IdcardOutlined, SaveOutlined } from '@ant-design/icons';
import axios from 'axios';

const { Option } = Select;

const Teste = () => {

  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('sistema');

  // Envio dos dados via Axios
  const onFinish = async (values) => {
    setLoading(true);
    try {
      // Formata a data do Moment/Dayjs para string ISO antes de enviar
      const payload = {
        ...values,
        dataAdmissao: values.dataAdmissao ? values.dataAdmissao.format('YYYY-MM-DD') : null,
      };

      const response = await axios.post('https://sua-api.com.br', payload);
      
      message.success('Usuário cadastrado com sucesso!');
      form.resetFields();
      setActiveTab('sistema');
      console.log('Resposta da API:', response.data);
    } catch (error) {
      console.error('Erro ao cadastrar:', error);
      message.error(error.response?.data?.message || 'Erro ao salvar os dados do usuário.');
    } finally {
      setLoading(false);
    }
  };

  // Caso haja erro de validação em uma aba que não está visível, muda o foco para ela
  const onFinishFailed = ({ errorFields }) => {
    if (errorFields.length > 0) {
      const firstErrorField = errorFields[0].name[0];
      const camposRH = ['cpf', 'cargo', 'departamento', 'salario', 'dataAdmissao'];
      
      if (camposRH.includes(firstErrorField)) {
        setActiveTab('rh');
      } else {
        setActiveTab('sistema');
      }
      message.warning('Por favor, verifique os campos obrigatórios destacados.');
    }
  };

  // Definição das Abas
  const items = [
    {
      key: 'sistema',
      label: (
        <span>
          <UserOutlined /> Dados do Sistema
        </span>
      ),
      forceRender: true, // Mantém os campos montados no DOM mesmo quando a aba está oculta
      children: (
        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item
              name="nome"
              label="Nome Completo"
              rules={[{ required: true, message: 'Informe o nome completo' }]}
            >
              <Input placeholder="Ex: João da Silva" />
            </Form.Item>
          </Col>

          <Col xs={24} md={12}>
            <Form.Item
              name="email"
              label="E-mail Corporativo"
              rules={[
                { required: true, message: 'Informe o e-mail' },
                { type: 'email', message: 'E-mail inválido' },
              ]}
            >
              <Input placeholder="joao.silva@empresa.com.br" />
            </Form.Item>
          </Col>

          <Col xs={24} md={8}>
            <Form.Item
              name="login"
              label="Usuário (Login)"
              rules={[{ required: true, message: 'Informe o login' }]}
            >
              <Input prefix={<UserOutlined />} placeholder="joao.silva" />
            </Form.Item>
          </Col>

          <Col xs={24} md={8}>
            <Form.Item
              name="senha"
              label="Senha"
              rules={[{ required: true, message: 'Informe a senha' }, { min: 6, message: 'Mínimo 6 caracteres' }]}
            >
              <Input.Password prefix={<LockOutlined />} placeholder="******" />
            </Form.Item>
          </Col>

          <Col xs={24} md={8}>
            <Form.Item
              name="perfil"
              label="Perfil de Acesso"
              rules={[{ required: true, message: 'Selecione o perfil' }]}
            >
              <Select placeholder="Selecione">
                <Option value="ADMIN">Administrador</Option>
                <Option value="GESTOR">Gestor</Option>
                <Option value="OPERADOR">Operador</Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>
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
        <Row gutter={16}>
          <Col xs={24} md={8}>
            <Form.Item
              name="cpf"
              label="CPF"
              rules={[{ required: true, message: 'Informe o CPF' }]}
            >
              <Input placeholder="000.000.000-00" maxLength={14} />
            </Form.Item>
          </Col>

          <Col xs={24} md={8}>
            <Form.Item
              name="departamento"
              label="Departamento"
              rules={[{ required: true, message: 'Selecione o departamento' }]}
            >
              <Select placeholder="Selecione">
                <Option value="TI">Tecnologia da Informação</Option>
                <Option value="RH">Recursos Humanos</Option>
                <Option value="FIN">Financeiro</Option>
                <Option value="COM">Comercial</Option>
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} md={8}>
            <Form.Item
              name="cargo"
              label="Cargo"
              rules={[{ required: true, message: 'Informe o cargo' }]}
            >
              <Input placeholder="Ex: Analista de Sistemas" />
            </Form.Item>
          </Col>

          <Col xs={24} md={12}>
            <Form.Item
              name="dataAdmissao"
              label="Data de Admissão"
              rules={[{ required: true, message: 'Informe a data de admissão' }]}
            >
              <DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} placeholder="Selecione a data" />
            </Form.Item>
          </Col>

          <Col xs={24} md={12}>
            <Form.Item
              name="salario"
              label="Salário Base (R$)"
              rules={[{ required: true, message: 'Informe o salário' }]}
            >
              <InputNumber
                style={{ width: '100%' }}
                decimalSeparator=","
                thousandSeparator="."
                precision={2}
                min={0}
                placeholder="0,00"
              />
            </Form.Item>
          </Col>
        </Row>
      ),
    },
  ];

  return (
    <Card title="Cadastro de Usuário" style={{ maxWidth: 900, margin: '24px auto' }}>
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        onFinishFailed={onFinishFailed}
        initialValues={{ perfil: 'OPERADOR' }}
      >
        <Tabs activeKey={activeTab} onChange={setActiveTab} items={items} />

        <div style={{ marginTop: 24, textAlign: 'right' }}>
          <Button onClick={() => form.resetFields()} style={{ marginRight: 8 }}>
            Limpar
          </Button>
          <Button type="primary" htmlType="submit" icon={<SaveOutlined />} loading={loading}>
            Salvar Usuário
          </Button>
        </div>
      </Form>
    </Card>
  );
  
};

export default Teste;
