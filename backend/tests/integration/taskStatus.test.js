const request = require('supertest');
const { getApp } = require('../helpers/testApp');

describe('Task status transition flow', () => {
  const app = getApp();
  let adminToken;
  let memberToken;
  let memberId;
  let taskId;

  beforeEach(async () => {
    const adminReg = await request(app).post('/api/auth/register').send({
      email: 'admin-status@test.com',
      password: 'password123',
      name: 'Admin',
      organizationName: 'Status Org',
      role: 'ADMIN',
    });
    adminToken = adminReg.body.data.accessToken;

    const memberReg = await request(app)
      .post('/api/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        email: 'member-status@test.com',
        password: 'password123',
        name: 'Member',
        role: 'MEMBER',
      });

    memberId = memberReg.body.data.id;

    const memberLogin = await request(app).post('/api/auth/login').send({
      email: 'member-status@test.com',
      password: 'password123',
    });
    memberToken = memberLogin.body.data.accessToken;

    const taskRes = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Workflow task',
        priority: 'HIGH',
        assigneeId: memberId,
        dueDate: '2030-12-31',
      });

    taskId = taskRes.body.data.id;
  });

  it('follows valid status workflow TODO -> IN_PROGRESS -> IN_REVIEW -> DONE', async () => {
    const steps = ['IN_PROGRESS', 'IN_REVIEW', 'DONE'];

    for (const status of steps) {
      const res = await request(app)
        .patch(`/api/tasks/${taskId}/status`)
        .set('Authorization', `Bearer ${memberToken}`)
        .send({ status });

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe(status);
    }
  });

  it('allows BLOCKED from IN_PROGRESS and return to TODO', async () => {
    await request(app)
      .patch(`/api/tasks/${taskId}/status`)
      .set('Authorization', `Bearer ${memberToken}`)
      .send({ status: 'IN_PROGRESS' });

    const blocked = await request(app)
      .patch(`/api/tasks/${taskId}/status`)
      .set('Authorization', `Bearer ${memberToken}`)
      .send({ status: 'BLOCKED' });

    expect(blocked.status).toBe(200);
    expect(blocked.body.data.status).toBe('BLOCKED');

    const todo = await request(app)
      .patch(`/api/tasks/${taskId}/status`)
      .set('Authorization', `Bearer ${memberToken}`)
      .send({ status: 'TODO' });

    expect(todo.status).toBe(200);
    expect(todo.body.data.status).toBe('TODO');
  });

  it('rejects invalid transition TODO -> DONE', async () => {
    const res = await request(app)
      .patch(`/api/tasks/${taskId}/status`)
      .set('Authorization', `Bearer ${memberToken}`)
      .send({ status: 'DONE' });

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('INVALID_STATUS_TRANSITION');
  });

  it('rejects status change by non-assignee member', async () => {
    const otherMember = await request(app)
      .post('/api/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        email: 'other@test.com',
        password: 'password123',
        name: 'Other',
        role: 'MEMBER',
      });

    const otherLogin = await request(app).post('/api/auth/login').send({
      email: 'other@test.com',
      password: 'password123',
    });

    const res = await request(app)
      .patch(`/api/tasks/${taskId}/status`)
      .set('Authorization', `Bearer ${otherLogin.body.data.accessToken}`)
      .send({ status: 'IN_PROGRESS' });

    expect(res.status).toBe(403);
  });
});
