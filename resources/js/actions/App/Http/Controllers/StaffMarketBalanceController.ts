import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\StaffMarketBalanceController::__invoke
* @see app/Http/Controllers/StaffMarketBalanceController.php:17
* @route '/admin/market-balance'
*/
const StaffMarketBalanceController = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: StaffMarketBalanceController.url(options),
    method: 'get',
})

StaffMarketBalanceController.definition = {
    methods: ["get","head"],
    url: '/admin/market-balance',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StaffMarketBalanceController::__invoke
* @see app/Http/Controllers/StaffMarketBalanceController.php:17
* @route '/admin/market-balance'
*/
StaffMarketBalanceController.url = (options?: RouteQueryOptions) => {
    return StaffMarketBalanceController.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffMarketBalanceController::__invoke
* @see app/Http/Controllers/StaffMarketBalanceController.php:17
* @route '/admin/market-balance'
*/
StaffMarketBalanceController.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: StaffMarketBalanceController.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffMarketBalanceController::__invoke
* @see app/Http/Controllers/StaffMarketBalanceController.php:17
* @route '/admin/market-balance'
*/
StaffMarketBalanceController.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: StaffMarketBalanceController.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StaffMarketBalanceController::__invoke
* @see app/Http/Controllers/StaffMarketBalanceController.php:17
* @route '/admin/market-balance'
*/
const StaffMarketBalanceControllerForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: StaffMarketBalanceController.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffMarketBalanceController::__invoke
* @see app/Http/Controllers/StaffMarketBalanceController.php:17
* @route '/admin/market-balance'
*/
StaffMarketBalanceControllerForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: StaffMarketBalanceController.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffMarketBalanceController::__invoke
* @see app/Http/Controllers/StaffMarketBalanceController.php:17
* @route '/admin/market-balance'
*/
StaffMarketBalanceControllerForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: StaffMarketBalanceController.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

StaffMarketBalanceController.form = StaffMarketBalanceControllerForm

export default StaffMarketBalanceController