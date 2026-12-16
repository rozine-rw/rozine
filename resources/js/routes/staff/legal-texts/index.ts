import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\StaffLegalTextController::publish
* @see app/Http/Controllers/StaffLegalTextController.php:27
* @route '/admin/app-control/legal-texts'
*/
export const publish = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: publish.url(options),
    method: 'post',
})

publish.definition = {
    methods: ["post"],
    url: '/admin/app-control/legal-texts',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StaffLegalTextController::publish
* @see app/Http/Controllers/StaffLegalTextController.php:27
* @route '/admin/app-control/legal-texts'
*/
publish.url = (options?: RouteQueryOptions) => {
    return publish.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffLegalTextController::publish
* @see app/Http/Controllers/StaffLegalTextController.php:27
* @route '/admin/app-control/legal-texts'
*/
publish.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: publish.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffLegalTextController::publish
* @see app/Http/Controllers/StaffLegalTextController.php:27
* @route '/admin/app-control/legal-texts'
*/
const publishForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: publish.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffLegalTextController::publish
* @see app/Http/Controllers/StaffLegalTextController.php:27
* @route '/admin/app-control/legal-texts'
*/
publishForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: publish.url(options),
    method: 'post',
})

publish.form = publishForm

const legalTexts = {
    publish: Object.assign(publish, publish),
}

export default legalTexts