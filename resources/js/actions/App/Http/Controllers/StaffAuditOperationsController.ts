import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\StaffAuditOperationsController::__invoke
* @see app/Http/Controllers/StaffAuditOperationsController.php:17
* @route '/admin/audits'
*/
const StaffAuditOperationsController = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: StaffAuditOperationsController.url(options),
    method: 'get',
})

StaffAuditOperationsController.definition = {
    methods: ["get","head"],
    url: '/admin/audits',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StaffAuditOperationsController::__invoke
* @see app/Http/Controllers/StaffAuditOperationsController.php:17
* @route '/admin/audits'
*/
StaffAuditOperationsController.url = (options?: RouteQueryOptions) => {
    return StaffAuditOperationsController.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffAuditOperationsController::__invoke
* @see app/Http/Controllers/StaffAuditOperationsController.php:17
* @route '/admin/audits'
*/
StaffAuditOperationsController.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: StaffAuditOperationsController.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffAuditOperationsController::__invoke
* @see app/Http/Controllers/StaffAuditOperationsController.php:17
* @route '/admin/audits'
*/
StaffAuditOperationsController.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: StaffAuditOperationsController.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StaffAuditOperationsController::__invoke
* @see app/Http/Controllers/StaffAuditOperationsController.php:17
* @route '/admin/audits'
*/
const StaffAuditOperationsControllerForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: StaffAuditOperationsController.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffAuditOperationsController::__invoke
* @see app/Http/Controllers/StaffAuditOperationsController.php:17
* @route '/admin/audits'
*/
StaffAuditOperationsControllerForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: StaffAuditOperationsController.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffAuditOperationsController::__invoke
* @see app/Http/Controllers/StaffAuditOperationsController.php:17
* @route '/admin/audits'
*/
StaffAuditOperationsControllerForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: StaffAuditOperationsController.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

StaffAuditOperationsController.form = StaffAuditOperationsControllerForm

export default StaffAuditOperationsController