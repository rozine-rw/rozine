import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\StaffRaiseFlowController::__invoke
* @see app/Http/Controllers/StaffRaiseFlowController.php:20
* @route '/admin/raise-flow'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/admin/raise-flow',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StaffRaiseFlowController::__invoke
* @see app/Http/Controllers/StaffRaiseFlowController.php:20
* @route '/admin/raise-flow'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffRaiseFlowController::__invoke
* @see app/Http/Controllers/StaffRaiseFlowController.php:20
* @route '/admin/raise-flow'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffRaiseFlowController::__invoke
* @see app/Http/Controllers/StaffRaiseFlowController.php:20
* @route '/admin/raise-flow'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StaffRaiseFlowController::__invoke
* @see app/Http/Controllers/StaffRaiseFlowController.php:20
* @route '/admin/raise-flow'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffRaiseFlowController::__invoke
* @see app/Http/Controllers/StaffRaiseFlowController.php:20
* @route '/admin/raise-flow'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffRaiseFlowController::__invoke
* @see app/Http/Controllers/StaffRaiseFlowController.php:20
* @route '/admin/raise-flow'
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

const raiseFlow = {
    index: Object.assign(index, index),
}

export default raiseFlow