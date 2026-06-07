const errorHandler = require('../../src/middleware/errorHandler');

describe('errorHandler (unit)', () => {
  const mockRes = () => {
    const res = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
  };

  it('returns 403 for CSRF errors', () => {
    const err = { code: 'EBADCSRFTOKEN', message: 'invalid csrf' };
    const res = mockRes();
    errorHandler(err, {}, res, () => {});
    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({ message: 'Invalid CSRF token' });
  });

  it('uses err.status when provided', () => {
    const err = Object.assign(new Error('Not found'), { status: 404 });
    const res = mockRes();
    errorHandler(err, {}, res, () => {});
    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: 'Not found' });
  });

  it('defaults to 500 for unknown errors', () => {
    const err = new Error('boom');
    const res = mockRes();
    errorHandler(err, {}, res, () => {});
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ message: 'boom' });
  });
});
