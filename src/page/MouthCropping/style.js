import styled from "styled-components";

export const Container = styled.div`
  display: flex;
  flex-direction: row;
  background: linear-gradient(180deg, #16191e 0%, #1a1b1a 51.7%, #101010 100%);

  min-height: 100vh;
`;

export const Sidebar = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 25px;
  background: #24293099;
  max-width: 100px;
  padding: 16px;
  margin-top: 95px;
  z-index: 1000;
`;

export const Content = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
`;

export const Title = styled.span`
  text-transform: uppercase;
  font-weight: 600;
  color: #b59b5b;
  text-align: center;
`;

export const Feature = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  position: relative;
`;

export const InputFeature = styled.div`
  width: 200px;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 20px;
  position: absolute;
  left: 0;
  background: #242930;
  padding: 16px 32px 16px 90px;
  border-radius: 100px;
  color: white;
`;

export const SettingsButton = styled.button`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 70px;
  height: 70px;
  border-radius: 100px;
  background: #b59b5b;
  border: none;
  z-index: 3;
`;
