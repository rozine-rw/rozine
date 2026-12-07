import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\StaffSandboxMeasuresController::__invoke
* @see app/Http/Controllers/StaffSandboxMeasuresController.php:21
* @route '/admin/sandbox-measures'
*/
const StaffSandboxMeasuresController = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: StaffSandboxMeasuresController.url(options),
    method: 'get',
})

StaffSandboxMeasuresController.definition = {
    methods: ["get","head"],
    url: '/admin/sandbox-measures',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StaffSandboxMeasuresController::__invoke
* @see app/Http/Controllers/StaffSandboxMeasuresController.php:21
* @route '/admin/sandbox-measures'
*/
StaffSandboxMeasuresController.url = (options?: RouteQueryOptions) => {
    return StaffSandboxMeasuresController.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffSandboxMeasuresController::__invoke
* @see app/Http/Controllers/StaffSandboxMeasuresController.php:21
* @route '/admin/sandbox-measures'
*/
StaffSandboxMeasuresController.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: StaffSandboxMeasuresController.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffSandboxMeasuresController::__invoke
* @see app/Http/Controllers/StaffSandboxMeasuresController.php:21
* @route '/admin/sandbox-measures'
*/
StaffSandboxMeasuresController.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: StaffSandboxMeasuresController.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StaffSandboxMeasuresController::__invoke
* @see app/Http/Controllers/StaffSandboxMeasuresController.php:21
* @route '/admin/sandbox-measures'
*/
const StaffSandboxMeasuresControllerForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: StaffSandboxMeasuresController.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffSandboxMeasuresController::__invoke
* @see app/Http/Controllers/StaffSandboxMeasuresController.php:21
* @route '/admin/sandbox-measures'
*/
StaffSandboxMeasuresControllerForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: StaffSandboxMeasuresController.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffSandboxMeasuresController::__invoke
* @see app/Http/Controllers/StaffSandboxMeasuresController.php:21
* @route '/admin/sandbox-measures'
*/
StaffSandboxMeasuresControllerForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: StaffSandboxMeasuresController.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

StaffSandboxMeasuresController.form = StaffSandboxMeasuresControllerForm

export default StaffSandboxMeasuresController