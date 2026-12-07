import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\StaffRepaymentsController::__invoke
* @see app/Http/Controllers/StaffRepaymentsController.php:22
* @route '/admin/repayments'
*/
const StaffRepaymentsController = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: StaffRepaymentsController.url(options),
    method: 'get',
})

StaffRepaymentsController.definition = {
    methods: ["get","head"],
    url: '/admin/repayments',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StaffRepaymentsController::__invoke
* @see app/Http/Controllers/StaffRepaymentsController.php:22
* @route '/admin/repayments'
*/
StaffRepaymentsController.url = (options?: RouteQueryOptions) => {
    return StaffRepaymentsController.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffRepaymentsController::__invoke
* @see app/Http/Controllers/StaffRepaymentsController.php:22
* @route '/admin/repayments'
*/
StaffRepaymentsController.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: StaffRepaymentsController.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffRepaymentsController::__invoke
* @see app/Http/Controllers/StaffRepaymentsController.php:22
* @route '/admin/repayments'
*/
StaffRepaymentsController.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: StaffRepaymentsController.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StaffRepaymentsController::__invoke
* @see app/Http/Controllers/StaffRepaymentsController.php:22
* @route '/admin/repayments'
*/
const StaffRepaymentsControllerForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: StaffRepaymentsController.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffRepaymentsController::__invoke
* @see app/Http/Controllers/StaffRepaymentsController.php:22
* @route '/admin/repayments'
*/
StaffRepaymentsControllerForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: StaffRepaymentsController.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffRepaymentsController::__invoke
* @see app/Http/Controllers/StaffRepaymentsController.php:22
* @route '/admin/repayments'
*/
StaffRepaymentsControllerForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: StaffRepaymentsController.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

StaffRepaymentsController.form = StaffRepaymentsControllerForm

export default StaffRepaymentsController