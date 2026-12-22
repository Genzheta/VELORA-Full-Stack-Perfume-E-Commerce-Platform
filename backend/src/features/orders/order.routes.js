const { Router } = require('express');


function orderRoutes(controller, requireAuth, requireAdmin) {
  const router = Router();

  router.post('/orders', requireAuth, controller.create);
  router.get('/orders', requireAuth, controller.listMine);
  router.get('/orders/:id', requireAuth, controller.getOne);
  router.get('/admin/orders', requireAuth, requireAdmin, controller.listAll);
  router.patch('/orders/:id/status', requireAuth, requireAdmin, controller.changeStatus);

  return router;
}

module.exports = { orderRoutes };