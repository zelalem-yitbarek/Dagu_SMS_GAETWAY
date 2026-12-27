import mongoose from 'mongoose';
import { ApiError } from '../../utils/api-error.js';
import { SubcityModel } from '../subcities/subcities.model.js';
import { WoredaModel, woredaNameCollation, type WoredaStatus } from './woreda.model.js';
import type {CreateWoredaInput,UpdateWoredaInput} from './woreda.validator.js';

// Business logic for woredas. Throws ApiError for expected failures (400/404/409);
// the controller only maps HTTP requests to these functions.

/** Each woreda is returned with its sub-city, that sub-city's city, and the city's region */
const SUBCITY_WITH_PARENTS = {
    path: 'subCity',
    select: 'name status city',
    populate: {
        path: 'city',
        select: 'name status region',
        populate: { path: 'region', select: 'name code status' },
    },
};

function assertValidId(id:string){
    if(!mongoose.isValidObjectId(id)){
        throw new ApiError('Invalid woreda id',400);
    }
}

/** Check SubCity Availability */
async function assertSubCityExists(subCityId:string){
    if(!(await SubcityModel.exists({_id:subCityId}))){
        throw new ApiError('SubCity not found: choose an existing SubCity',400);
    }
}

/** Throws 409 if the sub-city already has a woreda with this name (ignoring case) */
async function assertUniqueInSubCity(name:string,subCityId: string, excludeId?: string){
    const exclude = excludeId ? {_id:{$ne:excludeId}}:{};
    const taken = await WoredaModel.exists({name,subCity:subCityId,...exclude}).collation(woredaNameCollation);
    if(taken){
        throw new ApiError(`A woreda named "${name}" already exists in this SubCity`,409);
    }
}

export async function createWoreda(input:CreateWoredaInput){
    await assertSubCityExists(input.subCity);
    await assertUniqueInSubCity(input.name,input.subCity);

    const woreda = await WoredaModel.create(input);
    return woreda.populate(SUBCITY_WITH_PARENTS);
}

export async function listWoredas(filter:{subCity?:string; status?:WoredaStatus} = {}){
    if(filter.subCity && !mongoose.isValidObjectId(filter.subCity)){
        throw new ApiError('Invalid SubCity id',400);
    }

    const query = {
        ...(filter.subCity && {subCity:filter.subCity}),
        ...(filter.status && {status:filter.status}),
    };
    return WoredaModel.find(query).sort({name:1}).populate(SUBCITY_WITH_PARENTS);
}

export async function getWoredaById(id:string){
    assertValidId(id);

    const woreda = await WoredaModel.findById(id).populate(SUBCITY_WITH_PARENTS);
    if(!woreda){
        throw new ApiError('Woreda not found',404);
    }
    return woreda;
}

export async function updateWoreda(id:string,input:UpdateWoredaInput){
    assertValidId(id);

    const current = await WoredaModel.findById(id);
    if(!current){
        throw new ApiError('Woreda not found',404);
    }

    if(input.subCity){
        await assertSubCityExists(input.subCity);
    }

    // Uniqueness depends on the name AND sub-city the woreda will have after the update
    if(input.name || input.subCity){
        await assertUniqueInSubCity(input.name ?? current.name, input.subCity ?? current.subCity.toString(), id);
    }

    const woreda = await WoredaModel.findByIdAndUpdate(id,input,{
        returnDocument:'after',
        runValidators:true,
    }).populate(SUBCITY_WITH_PARENTS);

    if(!woreda){
        throw new ApiError('Woreda not found',404);
    }
    return woreda;
}

export async function deleteWoreda(id:string){
    assertValidId(id);

    const woreda = await WoredaModel.findByIdAndDelete(id);
    if(!woreda){
        throw new ApiError('Woreda not found',404);
    }
    return woreda;
}

/** For the sub-city service: a sub-city with woredas shouldn't be deleted */
export async function countWoredasInSubCity(subCityId:string){
    return WoredaModel.countDocuments({subCity:subCityId});
}
