import express from 'express';
import mongoose from 'mongoose';
import request from 'supertest';
import genresRouter from '../../routes/genres';
import { Genre } from '../../models/genre';
import { User } from '../../models/user';

const app = express();
app.use(express.json());
app.use('/genres', genresRouter);

describe('/genres', () => {
  describe('GET /', () => {
    it('should return all genres', async () => {
      await Genre.collection.insertMany([
        { name: 'Action' },
        { name: 'Comedy' },
      ]);

      const res = await request(app).get('/genres');

      expect(res.status).toBe(200);
      expect(res.body.length).toBe(2);
      expect(
        res.body.some((g: { name: string }) => g.name === 'Action'),
      ).toBeTruthy();
      expect(
        res.body.some((g: { name: string }) => g.name === 'Comedy'),
      ).toBeTruthy();
    });
  });

  describe('GET /:id', () => {
    it('should return a genre if valid id is passed', async () => {
      const genre = new Genre({ name: 'genre1' });
      await genre.save();

      const res = await request(app).get(`/genres/${genre._id.toString()}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('name', genre.name);
    });

    it('should return 404 if not genre with given Id exists', async () => {
      const id = new mongoose.Types.ObjectId();
      const res = await request(app).get(`/genres/${id.toString()}`);

      expect(res.status).toBe(404);
    });
  });

  describe('DELETE /', () => {
    let token: string;
    let genre: InstanceType<typeof Genre>;
    let id: string;

    beforeEach(async () => {
      token = new User({ isAdmin: true }).generateAuthToken();
      genre = new Genre({ name: 'genre1' });
      await genre.save();
      id = genre._id.toString();
    });

    it('should return 404 if not genre with given Id exists', async () => {
      const notFoundId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .delete(`/genres/${notFoundId}`)
        .set('x-auth-token', token);

      expect(res.status).toBe(404);
    });

    it('should return 401 if client is not logged in', async () => {
      token = '';

      const notFoundId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .delete(`/genres/${notFoundId}`)
        .set('x-auth-token', token);

      expect(res.status).toBe(401);
    });

    it('should return 403 if the user is not an admin', async () => {
      token = new User({ isAdmin: false }).generateAuthToken();

      const notFoundId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .delete(`/genres/${notFoundId}`)
        .set('x-auth-token', token);

      expect(res.status).toBe(403);
    });

    it('should return 404 if id is invalid', async () => {
      const res = await request(app)
        .delete('/genres/1')
        .set('x-auth-token', token);

      expect(res.status).toBe(404);
    });

    it('should return 404 if no genre with the given id was found', async () => {
      id = new mongoose.Types.ObjectId().toString();

      const res = await request(app)
        .delete(`/genres/${id}`)
        .set('x-auth-token', token);

      expect(res.status).toBe(404);
    });

    it('should delete the genre if input is valid', async () => {
      await request(app).delete(`/genres/${id}`).set('x-auth-token', token);

      const genreInDb = await Genre.findById(id);

      expect(genreInDb).toBeNull();
    });

    it('should return the removed genre', async () => {
      const res = await request(app)
        .delete(`/genres/${id}`)
        .set('x-auth-token', token);

      expect(res.body).toHaveProperty('_id', genre._id.toHexString());
      expect(res.body).toHaveProperty('name', genre.name);
    });
  });

  describe('PUT  /:id', () => {
    let token: string;
    let genre: InstanceType<typeof Genre>;
    let newName: string;

    let id: string;

    beforeEach(async () => {
      token = new User({ isAdmin: true }).generateAuthToken();
      genre = new Genre({ name: 'genre1' });
      await genre.save();
      id = genre._id.toString();
      newName = 'updatedName';
    });

    it('should return 404 if not genre with given Id exists', async () => {
      const notFoundId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .put(`/genres/${notFoundId}`)
        .set('x-auth-token', token)
        .send({ name: newName });

      expect(res.status).toBe(404);
    });

    it('should return 401 if client is not logged in', async () => {
      token = '';

      const notFoundId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .put(`/genres/${notFoundId}`)
        .set('x-auth-token', token)
        .send({ name: newName });

      expect(res.status).toBe(401);
    });

    it('should return 403 if the user is not an admin', async () => {
      token = new User({ isAdmin: false }).generateAuthToken();

      const notFoundId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .put(`/genres/${notFoundId}`)
        .set('x-auth-token', token)
        .send({ name: newName });

      expect(res.status).toBe(403);
    });

    it('should return 404 if id is invalid', async () => {
      const res = await request(app)
        .put('/genres/1')
        .set('x-auth-token', token)
        .send({ name: newName });

      expect(res.status).toBe(404);
    });

    it('should return 404 if no genre with the given id was found', async () => {
      id = new mongoose.Types.ObjectId().toString();

      const res = await request(app)
        .put(`/genres/${id}`)
        .set('x-auth-token', token)
        .send({ name: newName });

      expect(res.status).toBe(404);
    });

    it('should update the genre if input is valid', async () => {
      await request(app)
        .put(`/genres/${id}`)
        .set('x-auth-token', token)
        .send({ name: newName });

      const genreInDb = await Genre.findById(id);

      expect(genreInDb?.name).toBe(newName);
    });

    it('should return the updated genre', async () => {
      const res = await request(app)
        .put(`/genres/${id}`)
        .set('x-auth-token', token)
        .send({ name: newName });

      expect(res.body).toHaveProperty('_id', genre._id.toHexString());
      expect(res.body).toHaveProperty('name', newName);
    });
  });

  describe('POST /', () => {
    let token: string;

    beforeEach(() => {
      token = new User({ isAdmin: true }).generateAuthToken();
    });

    it('should return a 401 if client is not logged in', async () => {
      token = '';

      const res = await request(app).post('/genres').send({ name: 'genre1' });

      expect(res.status).toBe(401);
    });

    it('should return a 400 if genre is less than 5 characters', async () => {
      const res = await request(app)
        .post('/genres')
        .set('x-auth-token', token)
        .send({ name: '1234' });

      expect(res.status).toBe(400);
    });

    it('should return a 400 if genre is more than 50 characters', async () => {
      const name = new Array(52).join('a'); // 51 characters

      const res = await request(app)
        .post('/genres')
        .set('x-auth-token', token)
        .send({ name });

      expect(res.status).toBe(400);
    });

    it('should save the genre if it is valid', async () => {
      await request(app)
        .post('/genres')
        .set('x-auth-token', token)
        .send({ name: 'Valid Genre' });

      const genre = await Genre.find({ name: 'Valid Genre' });

      expect(genre).not.toBeNull();
    });

    it('should return the genre if it is valid', async () => {
      const localToken = new User({ isAdmin: true }).generateAuthToken();

      const res = await request(app)
        .post('/genres')
        .set('x-auth-token', localToken)
        .send({ name: 'Valid Genre' });

      expect(res.body).toHaveProperty('_id');
    });
  });
});
