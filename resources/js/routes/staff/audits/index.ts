import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\StaffAuditOperationsController::__invoke
* @see app/Http/Controllers/StaffAuditOperationsController.php:17
* @route '/admin/audits'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/admin/audits',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StaffAuditOperationsController::__invoke
* @see app/Http/Controllers/StaffAuditOperationsController.php:17
* @route '/admin/audits'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffAuditOperationsController::__invoke
* @see app/Http/Controllers/StaffAuditOperationsController.php:17
* @route '/admin/audits'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffAuditOperationsController::__invoke
* @see app/Http/Controllers/StaffAuditOperationsController.php:17
* @route '/admin/audits'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StaffAuditOperationsController::__invoke
* @see app/Http/Controllers/StaffAuditOperationsController.php:17
* @route '/admin/audits'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffAuditOperationsController::__invoke
* @see app/Http/Controllers/StaffAuditOperationsController.php:17
* @route '/admin/audits'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffAuditOperationsController::__invoke
* @see app/Http/Controllers/StaffAuditOperationsController.php:17
* @route '/admin/audits'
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

const audits = {
    index: Object.assign(index, index),
}

export default audits