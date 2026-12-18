import { Component } from 'react';
import ErrorPage from '../pages/ErrorPage';

// Captura errores de renderizado de React. Los errores HTTP se gestionan por separado.
export default class ErrorBoundary extends Component {
  constructor(props){super(props);this.state={fallo:false};}
  static getDerivedStateFromError(){return {fallo:true};}
  componentDidCatch(error,info){
    if(import.meta.env.DEV) console.error('ACTIVATI: error de interfaz', error,info.componentStack);
  }
  render(){return this.state.fallo?<ErrorPage variant="inesperado" compact/>:this.props.children;}
}
