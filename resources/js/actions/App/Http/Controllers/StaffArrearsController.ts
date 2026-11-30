import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\StaffArrearsController::__invoke
* @see app/Http/Controllers/StaffArrearsController.php:23
* @route '/admin/arrears'
*/
const StaffArrearsController = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: StaffArrearsController.url(options),
    method: 'get',
})

StaffArrearsController.definition = {
    methods: ["get","head"],
    url: '/admin/arrears',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StaffArrearsController::__invoke
* @see app/Http/Controllers/StaffArrearsController.php:23
* @route '/admin/arrears'
*/
StaffArrearsController.url = (options?: RouteQueryOptions) => {
    return StaffArrearsController.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffArrearsController::__invoke
* @see app/Http/Controllers/StaffArrearsController.php:23
* @route '/admin/arrears'
*/
StaffArrearsController.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: StaffArrearsController.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffArrearsController::__invoke
* @see app/Http/Controllers/StaffArrearsController.php:23
* @route '/admin/arrears'
*/
StaffArrearsController.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: StaffArrearsController.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StaffArrearsController::__invoke
* @see app/Http/Controllers/StaffArrearsController.php:23
* @route '/admin/arrears'
*/
const StaffArrearsControllerForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: StaffArrearsController.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffArrearsController::__invoke
* @see app/Http/Controllers/StaffArrearsController.php:23
* @route '/admin/arrears'
*/
StaffArrearsControllerForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: StaffArrearsController.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffArrearsController::__invoke
* @see app/Http/Controllers/StaffArrearsController.php:23
* @route '/admin/arrears'
*/
StaffArrearsControllerForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: StaffArrearsController.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

StaffArrearsController.form = StaffArrearsControllerForm

export default StaffArrearsController