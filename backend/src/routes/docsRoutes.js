const router = require('express').Router();
const swaggerUi = require('swagger-ui-express');
const spec = require('../config/swagger');

router.use(swaggerUi.serve);
router.get('/', swaggerUi.setup(spec));

module.exports = router;
