import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\StaffRaiseFlowController::__invoke
* @see app/Http/Controllers/StaffRaiseFlowController.php:20
* @route '/admin/raise-flow'
*/
const StaffRaiseFlowController = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: StaffRaiseFlowController.url(options),
    method: 'get',
})

StaffRaiseFlowController.definition = {
    methods: ["get","head"],
    url: '/admin/raise-flow',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StaffRaiseFlowController::__invoke
* @see app/Http/Controllers/StaffRaiseFlowController.php:20
* @route '/admin/raise-flow'
*/
StaffRaiseFlowController.url = (options?: RouteQueryOptions) => {
    return StaffRaiseFlowController.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffRaiseFlowController::__invoke
* @see app/Http/Controllers/StaffRaiseFlowController.php:20
* @route '/admin/raise-flow'
*/
StaffRaiseFlowController.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: StaffRaiseFlowController.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffRaiseFlowController::__invoke
* @see app/Http/Controllers/StaffRaiseFlowController.php:20
* @route '/admin/raise-flow'
*/
StaffRaiseFlowController.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: StaffRaiseFlowController.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StaffRaiseFlowController::__invoke
* @see app/Http/Controllers/StaffRaiseFlowController.php:20
* @route '/admin/raise-flow'
*/
const StaffRaiseFlowControllerForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: StaffRaiseFlowController.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffRaiseFlowController::__invoke
* @see app/Http/Controllers/StaffRaiseFlowController.php:20
* @route '/admin/raise-flow'
*/
StaffRaiseFlowControllerForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: StaffRaiseFlowController.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffRaiseFlowController::__invoke
* @see app/Http/Controllers/StaffRaiseFlowController.php:20
* @route '/admin/raise-flow'
*/
StaffRaiseFlowControllerForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: StaffRaiseFlowController.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

StaffRaiseFlowController.form = StaffRaiseFlowControllerForm

export default StaffRaiseFlowController