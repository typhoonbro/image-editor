import createGlobalState from "react-create-global-state";

const [useIsLogin, Provider] = createGlobalState(false);
export const LoginProvider = Provider;
export default useIsLogin;