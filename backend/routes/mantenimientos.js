import { Router } from 'express';
import { consultarColeccion } from '../filtros.js';
import { exigirRol } from '../auth.js';

const envolver = funcion => (req,res,next) => Promise.resolve().then(() => funcion(req,res)).catch(next);

export function rutasMantenimientos(repositorio) {
  const router=Router();
  router.get('/',envolver(async (req,res) => {
    const {activos,mantenimientos}=await repositorio.snapshot();
    res.json(consultarColeccion('mantenimientos',mantenimientos,req.query,activos));
  }));
  router.get('/:id',envolver(async (req,res) => res.json(await repositorio.obtenerMantenimiento(req.params.id))));
  router.post('/',exigirRol('admin','operador'),envolver(async (req,res) => res.status(201).json(await repositorio.crearMantenimiento(req.body))));
  router.put('/:id',exigirRol('admin','operador'),envolver(async (req,res) => res.json(await repositorio.actualizarMantenimiento(req.params.id,req.body))));
  router.delete('/:id',exigirRol('admin','operador'),envolver(async (req,res) => {
    await repositorio.eliminarMantenimiento(req.params.id);
    res.status(204).end();
  }));
  return router;
}
