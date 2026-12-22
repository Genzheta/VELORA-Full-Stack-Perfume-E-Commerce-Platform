const { validateCheckout } = require('./order.validation');
const { createOrder } = require('./order.service');
const { listMyOrders, getOrder, updateStatus } = require('./order.query.service');

const errorStatus = {
  'Cart is empty': [422, 'CART_EMPTY'],
  'Product unavailable': [422, 'PRODUCT_UNAVAILABLE'],
  'Invalid quantity': [422, 'INVALID_QUANTITY'],
  'Insufficient stock': [409, 'INSUFFICIENT_STOCK'],
  'Status change not allowed': [409, 'INVALID_STATUS_CHANGE'],
  'Order not found': [404, 'NOT_FOUND'],
};

const fail = (res, status, code, message, details = []) =>
  res.status(status).json({ success: false, error: { code, message, details } });


const toApi = (order) => {
  const { _id, __v, checkoutKey, ...rest } = order.toObject ? order.toObject() : order;
  return { id: String(_id), ...rest };
};

const handle = (fn) => async (req, res, next) => {
  try {
    await fn(req, res);
  } catch (error) {
    if (error.name === 'CastError') return fail(res, 400, 'VALIDATION_ERROR', 'Invalid ID');
    const known = errorStatus[error.message];
    if (known) return fail(res, ...known, error.message);
    return next(error);
  }
};

function orderController(deps) {
  const { Order, deliveryFeeCents, emitOrderUpdated = () => {} } = deps;

  return {
    create: handle(async (req, res) => {
      const details = validateCheckout(req.body);
      if (details.length) return fail(res, 400, 'VALIDATION_ERROR', 'Please check the submitted information.', details);
      const order = await createOrder(deps, req.user.id, req.body, deliveryFeeCents);
      res.status(201).json({ success: true, data: { order: toApi(order) } });
    }),

    listMine: handle(async (req, res) => {
      const items = (await listMyOrders(Order, req.user.id)).map(toApi);
      res.json({ success: true, data: { items, total: items.length, page: 1, limit: items.length } });
    }),

    getOne: handle(async (req, res) => {
      const order = await getOrder(Order, req.user, req.params.id);
      if (!order) return fail(res, 404, 'NOT_FOUND', 'Order not found');
      res.json({ success: true, data: { order: toApi(order) } });
    }),

    listAll: handle(async (req, res) => {
      const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
      const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);
      const filter = typeof req.query.status === 'string' ? { status: req.query.status } : {};
      const [orders, total] = await Promise.all([
        Order.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
        Order.countDocuments(filter),
      ]);
      res.json({ success: true, data: { items: orders.map(toApi), total, page, limit } });
    }),

    changeStatus: handle(async (req, res) => {
      const order = await updateStatus(deps, req.params.id, req.body?.status);
      emitOrderUpdated(order);
      res.json({ success: true, data: { order: toApi(order) } });
    }),
  };
}

module.exports = { orderController };