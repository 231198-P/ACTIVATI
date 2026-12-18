import { Router } from 'express';
import { consultarColeccion } from '../filtros.js';
import { exigirRol } from '../auth.js';

const envolver = funcion => (req,res,next) => Promise.resolve().then(() => funcion(req,res)).catch(next);

export function rutasActivos(repositorio) {
  const router=Router();
  router.get('/',envolver(async (req,res) => res.json(consultarColeccion('activos',await repositorio.listarActivos(),req.query))));
  router.get('/:id',envolver(async (req,res) => res.json(await repositorio.obtenerActivo(req.params.id))));
  router.post('/',exigirRol('admin','operador'),envolver(async (req,res) => res.status(201).json(await repositorio.crearActivo(req.body))));
  router.put('/:id',exigirRol('admin','operador'),envolver(async (req,res) => res.json(await repositorio.actualizarActivo(req.params.id,req.body))));
  router.delete('/:id',exigirRol('admin','operador'),envolver(async (req,res) => {
    await repositorio.eliminarActivo(req.params.id);
    res.status(204).end();
  }));
  return router;
}
