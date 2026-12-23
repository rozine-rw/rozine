import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\StaffTaskController::__invoke
* @see app/Http/Controllers/StaffTaskController.php:23
* @route '/admin/tasks'
*/
const StaffTaskController = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: StaffTaskController.url(options),
    method: 'get',
})

StaffTaskController.definition = {
    methods: ["get","head"],
    url: '/admin/tasks',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StaffTaskController::__invoke
* @see app/Http/Controllers/StaffTaskController.php:23
* @route '/admin/tasks'
*/
StaffTaskController.url = (options?: RouteQueryOptions) => {
    return StaffTaskController.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffTaskController::__invoke
* @see app/Http/Controllers/StaffTaskController.php:23
* @route '/admin/tasks'
*/
StaffTaskController.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: StaffTaskController.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffTaskController::__invoke
* @see app/Http/Controllers/StaffTaskController.php:23
* @route '/admin/tasks'
*/
StaffTaskController.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: StaffTaskController.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StaffTaskController::__invoke
* @see app/Http/Controllers/StaffTaskController.php:23
* @route '/admin/tasks'
*/
const StaffTaskControllerForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: StaffTaskController.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffTaskController::__invoke
* @see app/Http/Controllers/StaffTaskController.php:23
* @route '/admin/tasks'
*/
StaffTaskControllerForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: StaffTaskController.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffTaskController::__invoke
* @see app/Http/Controllers/StaffTaskController.php:23
* @route '/admin/tasks'
*/
StaffTaskControllerForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: StaffTaskController.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

StaffTaskController.form = StaffTaskControllerForm

export default StaffTaskController