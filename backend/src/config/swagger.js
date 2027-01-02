const json = (example) => ({ 'application/json': { schema: { type: 'object' }, example } });
const paths = {};

// method, path, summary, access, success code, success example, error code, error message, request body, query names
function add(method, path, summary, access, code, ok, errCode, message, body, query = []) {
  const ids = path.includes('{id}') ? [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }] : [];
  paths[path] = paths[path] || {};
  paths[path][method] = {
    tags: [path.split('/')[2]],
    summary: `${summary} (${access})`,
    security: access === 'Public' ? [] : [{ bearer: [] }],
    parameters: [...ids, ...query.map((name) => ({ in: 'query', name, schema: { type: 'string' } }))],
    ...(body && { requestBody: { required: true, content: json(body) } }),
    responses: {
      [code]: { description: 'Success', content: json({ success: true, ...ok }) },
      [errCode]: { description: 'Error', content: json({ success: false, message }) },
    },
  };
}

const user = { name: 'Ada', email: 'ada@example.com', role: 'member', isActive: true };
const book = { title: 'Things Fall Apart', author: 'Chinua Achebe', description: 'A novel', totalCopies: 2 };
const loan = { status: 'Pending', resource: 'RESOURCE_ID' };
const visit = { date: '2027-01-10', timeSlot: '09:00-11:00', resources: [] };
const login = { email: 'ada@example.com', password: 'yourPassword' };

add('post', '/api/auth/signup', 'Register', 'Public', 201, { user }, 400, 'Email is already registered', { name: 'Ada', ...login });
add('post', '/api/auth/login', 'Log in', 'Public', 200, { token: 'JWT', user }, 401, 'Invalid email or password', login);
add('get', '/api/users/profile', 'My profile', 'Private', 200, { user }, 401, 'Please log in');
add('put', '/api/users/profile', 'Update profile', 'Private', 200, { user }, 400, 'Name cannot be empty', { name: 'Ada', phone: '08000000000' });
add('get', '/api/users', 'List users', 'Admin', 200, { users: [user] }, 403, 'Access denied');
add('patch', '/api/users/{id}/status', 'Activate or deactivate', 'Admin', 200, { user }, 400, 'You cannot change your own account', { isActive: false });
add('patch', '/api/users/{id}/role', 'Change role', 'Admin', 200, { user }, 400, 'role must be member or admin', { role: 'admin' });

add('get', '/api/resources', 'Browse published', 'Public', 200, { resources: [book] }, 500, 'Server error', null, ['search', 'category', 'available']);
add('get', '/api/resources/admin/all', 'List all', 'Admin', 200, { resources: [book] }, 403, 'Access denied');
add('get', '/api/resources/{id}', 'One resource', 'Public', 200, { resource: book }, 404, 'Resource not found');
add('post', '/api/resources', 'Create', 'Admin', 201, { resource: book }, 400, 'totalCopies must be at least 1', book);
add('put', '/api/resources/{id}', 'Update', 'Admin', 200, { resource: book }, 400, 'Total copies is less than copies on loan', { totalCopies: 5 });
add('delete', '/api/resources/{id}', 'Delete', 'Admin', 200, { message: 'Resource deleted' }, 400, 'Cannot delete a resource with active loans');

add('post', '/api/loans', 'Request a loan', 'Private', 201, { loan }, 400, 'Loan limit of 3 reached', { resourceId: 'RESOURCE_ID' });
add('get', '/api/loans/my-loans', 'My loans', 'Private', 200, { loans: [loan] }, 401, 'Please log in');
add('get', '/api/loans', 'All loans', 'Admin', 200, { loans: [loan] }, 403, 'Access denied', null, ['status']);
add('get', '/api/loans/{id}', 'One loan', 'Owner or Admin', 200, { loan }, 403, 'Access denied');
add('patch', '/api/loans/{id}/cancel', 'Cancel my Pending loan', 'Private', 200, { loan: { status: 'Cancelled' } }, 400, 'Only Pending loans can be cancelled');
add('patch', '/api/loans/{id}/status', 'Change status', 'Admin', 200, { loan: { status: 'Approved' } }, 400, 'Cannot change Borrowed to Cancelled', { status: 'Approved' });

add('get', '/api/visits/availability', 'Spaces per slot', 'Private', 200, { date: '2027-01-10', slots: [{ timeSlot: '09:00-11:00', spacesLeft: 10 }] }, 400, 'date must be YYYY-MM-DD', null, ['date']);
add('post', '/api/visits', 'Book a visit', 'Private', 201, { visit }, 400, 'This time slot is full. Please choose another date or time', visit);
add('get', '/api/visits/my-visits', 'My visits', 'Private', 200, { visits: [visit] }, 401, 'Please log in');
add('get', '/api/visits', 'All visits', 'Admin', 200, { visits: [visit] }, 403, 'Access denied', null, ['date']);
add('patch', '/api/visits/{id}/cancel', 'Cancel my visit', 'Private', 200, { visit: { status: 'Cancelled' } }, 400, 'No Booked visit found to change');
add('patch', '/api/visits/{id}/status', 'Complete or cancel', 'Admin', 200, { visit: { status: 'Completed' } }, 400, 'status must be Completed or Cancelled', { status: 'Completed' });
add('get', '/api/admin/stats', 'Dashboard numbers', 'Admin', 200, { stats: { totalResources: 1, totalMembers: 1, pendingLoans: 0, borrowedLoans: 0, todaysVisits: 0 } }, 403, 'Access denied');

module.exports = {
  openapi: '3.0.0',
  info: { title: 'Library Management System API', version: '1.0.0' },
  components: { securitySchemes: { bearer: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } } },
  paths,
};
