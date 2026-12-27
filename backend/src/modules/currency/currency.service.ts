import mongoose from 'mongoose';
import { ApiError } from "../../utils/api-error.js";
import { CurrencyModel, currencyNameCollation, type CurrencyStatus } from "./currency.model.js";
import type { CreateCurrencyInput, UpdateCurrencyInput } from "./currency.validator.js";

function assertValidId(id: string) {
    if (!mongoose.isValidObjectId(id)) {
        throw new ApiError("Invalid currency id", 400);
    }
}

// Names and codes are unique regardless of case ("Birr" = "birr", "ETB" = "etb").
async function assertNameAvailable(name: string, excludeId?: string) {
    const taken = await CurrencyModel.exists({
        name,
        ...(excludeId && { _id: { $ne: excludeId } }),
    }).collation(currencyNameCollation);
    if (taken) {
        throw new ApiError(`A currency named "${name}" already exists`, 409);
    }
}

async function assertCodeAvailable(code: string, excludeId?: string) {
    const taken = await CurrencyModel.exists({
        code,
        ...(excludeId && { _id: { $ne: excludeId } }),
    }).collation(currencyNameCollation);
    if (taken) {
        throw new ApiError(`A currency with code "${code}" already exists`, 409);
    }
}

export async function createCurrency(input: CreateCurrencyInput) {
    await assertNameAvailable(input.name);
    await assertCodeAvailable(input.code);
    return CurrencyModel.create(input);
}

export async function listCurrencies(filter: { status?: CurrencyStatus } = {}) {
    const query = {
        ...(filter.status && { status: filter.status }),
    };
    return CurrencyModel.find(query).sort({ name: 1 });
}

export async function getCurrencyById(id: string) {
    assertValidId(id);
    const currency = await CurrencyModel.findById(id);
    if (!currency) {
        throw new ApiError("Currency not found", 404);
    }
    return currency;
}

export async function updateCurrency(id: string, input: UpdateCurrencyInput) {
    assertValidId(id);
    if (input.name !== undefined) {
        await assertNameAvailable(input.name, id);
    }
    if (input.code !== undefined) {
        await assertCodeAvailable(input.code, id);
    }
    // Update in place only: upsert is explicitly off, so a PATCH can never insert a
    // new currency, and $set touches only the fields that were sent.
    const currency = await CurrencyModel.findOneAndUpdate({ _id: id }, { $set: input }, {
        returnDocument: "after",
        runValidators: true,
        upsert: false,
    });
    if (!currency) {
        throw new ApiError("Currency not found", 404);
    }
    return currency;
}
