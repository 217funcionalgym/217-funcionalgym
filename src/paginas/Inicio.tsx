import Hero from "../components/Hero";
import Datos from "../secciones/Datos";
import Separador from "../secciones/Separador";
import ResumenHorario from "../secciones/ResumenHorario";
import ServiciosResumen from "../secciones/ServiciosResumen";
import { paginas } from "../config/paginas";
import { useMetadatos } from "../hooks/useMetadatos";

export default function Inicio() {
  useMetadatos(paginas.inicio);

  return (
    <>
      <Hero />
      <Datos />
      <Separador />
      <ResumenHorario />
      <ServiciosResumen />
    </>
  );
}
