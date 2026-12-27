import mongoose from 'mongoose';
import { ApiError } from '../../utils/api-error.js';
import { SubcityModel } from '../subcities/subcities.model.js';
import { WoredaModel, woredaNameCollation, type WoredaStatus } from './woreda.model.js';
