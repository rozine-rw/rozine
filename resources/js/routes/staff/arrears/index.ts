import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\StaffArrearsController::__invoke
* @see app/Http/Controllers/StaffArrearsController.php:24
* @route '/admin/arrears'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/admin/arrears',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StaffArrearsController::__invoke
* @see app/Http/Controllers/StaffArrearsController.php:24
* @route '/admin/arrears'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffArrearsController::__invoke
* @see app/Http/Controllers/StaffArrearsController.php:24
* @route '/admin/arrears'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffArrearsController::__invoke
* @see app/Http/Controllers/StaffArrearsController.php:24
* @route '/admin/arrears'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StaffArrearsController::__invoke
* @see app/Http/Controllers/StaffArrearsController.php:24
* @route '/admin/arrears'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffArrearsController::__invoke
* @see app/Http/Controllers/StaffArrearsController.php:24
* @route '/admin/arrears'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffArrearsController::__invoke
* @see app/Http/Controllers/StaffArrearsController.php:24
* @route '/admin/arrears'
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

const arrears = {
    index: Object.assign(index, index),
}

export default arrears