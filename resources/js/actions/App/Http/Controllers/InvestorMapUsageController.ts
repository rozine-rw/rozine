import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\InvestorMapUsageController::__invoke
* @see app/Http/Controllers/InvestorMapUsageController.php:15
* @route '/investor/portfolio/map-usage'
*/
const InvestorMapUsageController = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: InvestorMapUsageController.url(options),
    method: 'post',
})

InvestorMapUsageController.definition = {
    methods: ["post"],
    url: '/investor/portfolio/map-usage',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\InvestorMapUsageController::__invoke
* @see app/Http/Controllers/InvestorMapUsageController.php:15
* @route '/investor/portfolio/map-usage'
*/
InvestorMapUsageController.url = (options?: RouteQueryOptions) => {
    return InvestorMapUsageController.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InvestorMapUsageController::__invoke
* @see app/Http/Controllers/InvestorMapUsageController.php:15
* @route '/investor/portfolio/map-usage'
*/
InvestorMapUsageController.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: InvestorMapUsageController.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\InvestorMapUsageController::__invoke
* @see app/Http/Controllers/InvestorMapUsageController.php:15
* @route '/investor/portfolio/map-usage'
*/
const InvestorMapUsageControllerForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: InvestorMapUsageController.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\InvestorMapUsageController::__invoke
* @see app/Http/Controllers/InvestorMapUsageController.php:15
* @route '/investor/portfolio/map-usage'
*/
InvestorMapUsageControllerForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: InvestorMapUsageController.url(options),
    method: 'post',
})

InvestorMapUsageController.form = InvestorMapUsageControllerForm

export default InvestorMapUsageController