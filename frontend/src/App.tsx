
import { ThemeProvider, createGlobalStyle } from "styled-components";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Header from "./components/Header";
import Dashboard from "./pages/Dashboard";
import { ContractProvider } from "./context/ContractContext";




const GlobalStyle = createGlobalStyle`
*{

}
`;

export const App = () => {
  return (
    
      <ContractProvider>
      
        <Header/>
       
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
         
        </Routes>
      
    </ContractProvider>
    
  );
};