import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\StaffRepaymentsController::__invoke
* @see app/Http/Controllers/StaffRepaymentsController.php:21
* @route '/admin/repayments'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/admin/repayments',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StaffRepaymentsController::__invoke
* @see app/Http/Controllers/StaffRepaymentsController.php:21
* @route '/admin/repayments'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffRepaymentsController::__invoke
* @see app/Http/Controllers/StaffRepaymentsController.php:21
* @route '/admin/repayments'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffRepaymentsController::__invoke
* @see app/Http/Controllers/StaffRepaymentsController.php:21
* @route '/admin/repayments'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StaffRepaymentsController::__invoke
* @see app/Http/Controllers/StaffRepaymentsController.php:21
* @route '/admin/repayments'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffRepaymentsController::__invoke
* @see app/Http/Controllers/StaffRepaymentsController.php:21
* @route '/admin/repayments'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffRepaymentsController::__invoke
* @see app/Http/Controllers/StaffRepaymentsController.php:21
* @route '/admin/repayments'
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
* @see \App\Http\Controllers\StaffServicingController::__invoke
* @see app/Http/Controllers/StaffServicingController.php:16
* @route '/admin/repayments/data'
*/
export const data = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: data.url(options),
    method: 'get',
})

data.definition = {
    methods: ["get","head"],
    url: '/admin/repayments/data',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StaffServicingController::__invoke
* @see app/Http/Controllers/StaffServicingController.php:16
* @route '/admin/repayments/data'
*/
data.url = (options?: RouteQueryOptions) => {
    return data.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffServicingController::__invoke
* @see app/Http/Controllers/StaffServicingController.php:16
* @route '/admin/repayments/data'
*/
data.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: data.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffServicingController::__invoke
* @see app/Http/Controllers/StaffServicingController.php:16
* @route '/admin/repayments/data'
*/
data.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: data.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StaffServicingController::__invoke
* @see app/Http/Controllers/StaffServicingController.php:16
* @route '/admin/repayments/data'
*/
const dataForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: data.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffServicingController::__invoke
* @see app/Http/Controllers/StaffServicingController.php:16
* @route '/admin/repayments/data'
*/
dataForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: data.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffServicingController::__invoke
* @see app/Http/Controllers/StaffServicingController.php:16
* @route '/admin/repayments/data'
*/
dataForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: data.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

data.form = dataForm

const repayments = {
    index: Object.assign(index, index),
    data: Object.assign(data, data),
}

export default repayments