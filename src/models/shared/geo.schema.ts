import { Schema } from 'mongoose';

export const geoPointSchema = new Schema(
  {
    type: { type: String, enum: ['Point'], required: true },
    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator: (coords: number[]) => coords.length === 2,
        message: 'Point coordinates must be [lng, lat]',
      },
    },
  },
  { _id: false },
);

export const geoLineStringSchema = new Schema(
  {
    type: { type: String, enum: ['LineString'], required: true },
    coordinates: {
      type: [[Number]],
      required: true,
    },
  },
  { _id: false },
);
