import { LockOutlined, MailOutlined, UserOutlined } from '@ant-design/icons';
import { Button, Card, Form, Input, Space, Spin, message } from 'antd'
import { useEffect, useState } from 'react';
import { useAuth } from '../Login/AuthContext';
import { useNavigate } from 'react-router-dom';
import { updateUser } from '../../services/UserService';

const ProfilesComponent = () => {

    const [form]    = Form.useForm();
    const { Item }  = Form;

    const { user, atualizarUser } = useAuth();

    const navigate = useNavigate();
    const [loading, setLoading]    = useState(true);

    //Gravar
    const handleFinish = async(values) => {

      const userData = {
        _id: values._id, 
        login: values.login.toUpperCase()};
//        nome: values.nome.toUpperCase()};

      if (user.senha !== values.senha) {
        userData.senha = values.senha;
      }        

      setLoading(true);    

      updateUser(values._id, userData).then((response) => {

          atualizarUser(response.data);
          message.success('Registro atualizado com sucesso!')

          navigate('/')

      }).catch((error)=> {
        const errorMsg = error.response?.data?.message || error.message || 'Erro no servidor'
        message.error(errorMsg);
      });

      setLoading(false);    

    }

    const handleCancel = () => {
      navigate('/')
    }

    useEffect(() => {

      if (user) {

        setLoading(true);

        form.setFieldsValue(user);

        setLoading(false);
      }
    }, []);

  return (
    <>
      <Spin
        spinning={loading}
        fullscreen
      />

      <Card 
        style={{ maxWidth: 400, 
                 margin: '50px auto',
                 color: 'var(--primary-color)'}}
        title="Perfil do Usuário">
        <Form
          form={form}
          layout="vertical"
          onFinish={handleFinish}
        >
          <Item
              name="_id"
              key={"_id"}
              style={{ display: 'none'}}
              >
              <Input/>
          </Item>
          <Item
              name="login"
              key={"login"}
              label="Login"
              rules={[{ required: true, 
                        message: 'Informar seu login' }]}
              >
              <Input 
                  disabled
                  style={{ textTransform: 'uppercase' }}
                  placeholder="Seu Login"
                  prefix={<UserOutlined />} 
                  />
          </Item>
          <Item
              name="email"
              key={"email"}
              label="E-mail"
              rules={[
                { type: 'email',
                  message: 'O e-mail inserido não é válido!'
                },
                { required: true, 
                  message: 'Informar seu e-mail' }]}
              >

              <Input 
                  style={{ textTransform: 'uppercase' }}
//                  prefix={<MailOutlined />} 
                  />

          </Item>
          <Item
              name="senha"
              key={"senha"}
              label="Senha"
              rules={[{ required: true, 
                        message: 'Informar sua senha' }]}
              >
              <Input.Password
                prefix={<LockOutlined />}
                type="password"
                allowClear
                placeholder="Senha"
              />

          </Item>
          <Item>
                <Space>
                  <Button 
                      htmlType="button"
                      onClick={handleCancel}
                  >
                    Cancelar
                  </Button>
                  <Button 
                      type="primary" 
                      htmlType="submit"
                  >
                    Salvar
                  </Button>
                </Space>
          </Item>
        </Form>
      </Card>
    </>
  );

}

export default ProfilesComponent