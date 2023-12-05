import React, { useState } from "react";
import useIsLogin from "../../context/isLogin";
import "./style-login.css";
import { LockOutlined, MailOutline } from "@mui/icons-material";
import { Logo_SSAA } from "../../static";
import { login_img_1 } from "../../static/images/";

const Login = () => {
  const [isLogin, setIsLogin] = useIsLogin();
  const [login, setLogin] = useState({ user: "", password: "" });
  const [loginError, setLoginError] = useState(false);

  const handleLogin = (e) => {
    const { id, value } = e.target;
    setLogin((prev) => ({ ...prev, [id]: value }));
  };

  const siging = () => {
    return setIsLogin(true);
  };

  return (
    <>
      <div
        className="container-login"
        style={{
          backgroundImage: `url(${login_img_1})`,
        }}
      >
        <div className="content-login">
          <div className="infos-login">
            <span>Boas-vindas</span>

            <div className="form">
              <div className="input">
                <MailOutline />
                <input
                  onChange={handleLogin}
                  type="text"
                  placeholder="Nome de usuário"
                  id="user"
                />
              </div>

              <div className="input">
                <LockOutlined />
                <input
                  onChange={handleLogin}
                  type="password"
                  placeholder="Senha"
                  id="password"
                />
              </div>

              {loginError && (
                <span
                  style={{
                    fontSize: 14,
                    color: "white",
                    textAlign: "center",
                  }}
                >
                  ⚠️ Usuário e/ou senha incorretas!
                </span>
              )}

              <button onClick={siging} className="button-enter">
                Entrar
              </button>
            </div>

            <img className="logo" src={Logo_SSAA} alt="Logo - SSAA" />
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;
