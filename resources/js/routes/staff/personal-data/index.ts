import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\StaffPersonalDataController::index
* @see app/Http/Controllers/StaffPersonalDataController.php:51
* @route '/admin/personal-data'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/admin/personal-data',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StaffPersonalDataController::index
* @see app/Http/Controllers/StaffPersonalDataController.php:51
* @route '/admin/personal-data'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffPersonalDataController::index
* @see app/Http/Controllers/StaffPersonalDataController.php:51
* @route '/admin/personal-data'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffPersonalDataController::index
* @see app/Http/Controllers/StaffPersonalDataController.php:51
* @route '/admin/personal-data'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StaffPersonalDataController::index
* @see app/Http/Controllers/StaffPersonalDataController.php:51
* @route '/admin/personal-data'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffPersonalDataController::index
* @see app/Http/Controllers/StaffPersonalDataController.php:51
* @route '/admin/personal-data'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffPersonalDataController::index
* @see app/Http/Controllers/StaffPersonalDataController.php:51
* @route '/admin/personal-data'
*/
indexForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

index.form = indexForm

/**
* @see \App\Http\Controllers\StaffPersonalDataController::log
* @see app/Http/Controllers/StaffPersonalDataController.php:61
* @route '/admin/personal-data'
*/
export const log = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: log.url(options),
    method: 'post',
})

log.definition = {
    methods: ["post"],
    url: '/admin/personal-data',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StaffPersonalDataController::log
* @see app/Http/Controllers/StaffPersonalDataController.php:61
* @route '/admin/personal-data'
*/
log.url = (options?: RouteQueryOptions) => {
    return log.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffPersonalDataController::log
* @see app/Http/Controllers/StaffPersonalDataController.php:61
* @route '/admin/personal-data'
*/
log.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: log.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffPersonalDataController::log
* @see app/Http/Controllers/StaffPersonalDataController.php:61
* @route '/admin/personal-data'
*/
const logForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: log.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffPersonalDataController::log
* @see app/Http/Controllers/StaffPersonalDataController.php:61
* @route '/admin/personal-data'
*/
logForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: log.url(options),
    method: 'post',
})

log.form = logForm

/**
* @see \App\Http\Controllers\StaffPersonalDataController::copy
* @see app/Http/Controllers/StaffPersonalDataController.php:72
* @route '/admin/personal-data/{dataRequest}/copy'
*/
export const copy = (args: { dataRequest: string | number } | [dataRequest: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: copy.url(args, options),
    method: 'get',
})

copy.definition = {
    methods: ["get","head"],
    url: '/admin/personal-data/{dataRequest}/copy',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StaffPersonalDataController::copy
* @see app/Http/Controllers/StaffPersonalDataController.php:72
* @route '/admin/personal-data/{dataRequest}/copy'
*/
copy.url = (args: { dataRequest: string | number } | [dataRequest: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { dataRequest: args }
    }

    if (Array.isArray(args)) {
        args = {
            dataRequest: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        dataRequest: args.dataRequest,
    }

    return copy.definition.url
            .replace('{dataRequest}', parsedArgs.dataRequest.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffPersonalDataController::copy
* @see app/Http/Controllers/StaffPersonalDataController.php:72
* @route '/admin/personal-data/{dataRequest}/copy'
*/
copy.get = (args: { dataRequest: string | number } | [dataRequest: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: copy.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffPersonalDataController::copy
* @see app/Http/Controllers/StaffPersonalDataController.php:72
* @route '/admin/personal-data/{dataRequest}/copy'
*/
copy.head = (args: { dataRequest: string | number } | [dataRequest: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: copy.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StaffPersonalDataController::copy
* @see app/Http/Controllers/StaffPersonalDataController.php:72
* @route '/admin/personal-data/{dataRequest}/copy'
*/
const copyForm = (args: { dataRequest: string | number } | [dataRequest: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: copy.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffPersonalDataController::copy
* @see app/Http/Controllers/StaffPersonalDataController.php:72
* @route '/admin/personal-data/{dataRequest}/copy'
*/
copyForm.get = (args: { dataRequest: string | number } | [dataRequest: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: copy.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffPersonalDataController::copy
* @see app/Http/Controllers/StaffPersonalDataController.php:72
* @route '/admin/personal-data/{dataRequest}/copy'
*/
copyForm.head = (args: { dataRequest: string | number } | [dataRequest: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: copy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

copy.form = copyForm

/**
* @see \App\Http\Controllers\StaffPersonalDataController::complete
* @see app/Http/Controllers/StaffPersonalDataController.php:77
* @route '/admin/personal-data/{dataRequest}/complete'
*/
export const complete = (args: { dataRequest: string | number } | [dataRequest: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: complete.url(args, options),
    method: 'post',
})

complete.definition = {
    methods: ["post"],
    url: '/admin/personal-data/{dataRequest}/complete',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StaffPersonalDataController::complete
* @see app/Http/Controllers/StaffPersonalDataController.php:77
* @route '/admin/personal-data/{dataRequest}/complete'
*/
complete.url = (args: { dataRequest: string | number } | [dataRequest: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { dataRequest: args }
    }

    if (Array.isArray(args)) {
        args = {
            dataRequest: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        dataRequest: args.dataRequest,
    }

    return complete.definition.url
            .replace('{dataRequest}', parsedArgs.dataRequest.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffPersonalDataController::complete
* @see app/Http/Controllers/StaffPersonalDataController.php:77
* @route '/admin/personal-data/{dataRequest}/complete'
*/
complete.post = (args: { dataRequest: string | number } | [dataRequest: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: complete.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffPersonalDataController::complete
* @see app/Http/Controllers/StaffPersonalDataController.php:77
* @route '/admin/personal-data/{dataRequest}/complete'
*/
const completeForm = (args: { dataRequest: string | number } | [dataRequest: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: complete.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffPersonalDataController::complete
* @see app/Http/Controllers/StaffPersonalDataController.php:77
* @route '/admin/personal-data/{dataRequest}/complete'
*/
completeForm.post = (args: { dataRequest: string | number } | [dataRequest: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: complete.url(args, options),
    method: 'post',
})

complete.form = completeForm

/**
* @see \App\Http\Controllers\StaffPersonalDataController::refuse
* @see app/Http/Controllers/StaffPersonalDataController.php:84
* @route '/admin/personal-data/{dataRequest}/refuse'
*/
export const refuse = (args: { dataRequest: string | number } | [dataRequest: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: refuse.url(args, options),
    method: 'post',
})

refuse.definition = {
    methods: ["post"],
    url: '/admin/personal-data/{dataRequest}/refuse',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StaffPersonalDataController::refuse
* @see app/Http/Controllers/StaffPersonalDataController.php:84
* @route '/admin/personal-data/{dataRequest}/refuse'
*/
refuse.url = (args: { dataRequest: string | number } | [dataRequest: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { dataRequest: args }
    }

    if (Array.isArray(args)) {
        args = {
            dataRequest: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        dataRequest: args.dataRequest,
    }

    return refuse.definition.url
            .replace('{dataRequest}', parsedArgs.dataRequest.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffPersonalDataController::refuse
* @see app/Http/Controllers/StaffPersonalDataController.php:84
* @route '/admin/personal-data/{dataRequest}/refuse'
*/
refuse.post = (args: { dataRequest: string | number } | [dataRequest: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: refuse.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffPersonalDataController::refuse
* @see app/Http/Controllers/StaffPersonalDataController.php:84
* @route '/admin/personal-data/{dataRequest}/refuse'
*/
const refuseForm = (args: { dataRequest: string | number } | [dataRequest: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: refuse.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffPersonalDataController::refuse
* @see app/Http/Controllers/StaffPersonalDataController.php:84
* @route '/admin/personal-data/{dataRequest}/refuse'
*/
refuseForm.post = (args: { dataRequest: string | number } | [dataRequest: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: refuse.url(args, options),
    method: 'post',
})

refuse.form = refuseForm

const personalData = {
    index: Object.assign(index, index),
    log: Object.assign(log, log),
    copy: Object.assign(copy, copy),
    complete: Object.assign(complete, complete),
    refuse: Object.assign(refuse, refuse),
}

export default personalData