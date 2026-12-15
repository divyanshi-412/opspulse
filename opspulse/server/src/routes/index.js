const router = require('express').Router();
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const s = require('../validators/schemas');
const { z } = require('zod');
const authC = require('../controllers/authController');
const serviceC = require('../controllers/serviceController');
const incidentC = require('../controllers/incidentController');
const statsC = require('../controllers/statsController');

const idParam = z.object({ id: s.objectId });

router.get('/health', (_req, res) => res.json({ success: true, status: 'ok', uptime: process.uptime() }));

router.post('/auth/register', validate(s.register), authC.register);
router.post('/auth/login', validate(s.login), authC.login);
router.get('/auth/me', auth, authC.me);

router.use(auth); // everything below requires a valid token

router.get('/stats', statsC.overview);

router.get('/services', serviceC.list);
router.post('/services', validate(s.service), serviceC.create);
router.put('/services/:id', validate(idParam, 'params'), validate(s.service), serviceC.update);
router.delete('/services/:id', validate(idParam, 'params'), serviceC.remove);

router.get('/incidents', validate(s.incidentQuery, 'query'), incidentC.list);
router.post('/incidents', validate(s.incidentCreate), incidentC.create);
router.get('/incidents/:id', validate(idParam, 'params'), incidentC.get);
router.patch('/incidents/:id', validate(idParam, 'params'), validate(s.incidentUpdate), incidentC.update);
router.post('/incidents/:id/updates', validate(idParam, 'params'), validate(s.timelineUpdate), incidentC.addUpdate);
router.delete('/incidents/:id', validate(idParam, 'params'), incidentC.remove);

module.exports = router;
