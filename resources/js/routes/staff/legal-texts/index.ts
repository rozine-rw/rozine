import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\StaffLegalTextController::publish
* @see app/Http/Controllers/StaffLegalTextController.php:29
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
* @see app/Http/Controllers/StaffLegalTextController.php:29
* @route '/admin/app-control/legal-texts'
*/
publish.url = (options?: RouteQueryOptions) => {
    return publish.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffLegalTextController::publish
* @see app/Http/Controllers/StaffLegalTextController.php:29
* @route '/admin/app-control/legal-texts'
*/
publish.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: publish.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffLegalTextController::publish
* @see app/Http/Controllers/StaffLegalTextController.php:29
* @route '/admin/app-control/legal-texts'
*/
const publishForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: publish.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffLegalTextController::publish
* @see app/Http/Controllers/StaffLegalTextController.php:29
* @route '/admin/app-control/legal-texts'
*/
publishForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: publish.url(options),
    method: 'post',
})

publish.form = publishForm

/**
* @see \App\Http\Controllers\StaffLegalTextController::edit
* @see app/Http/Controllers/StaffLegalTextController.php:54
* @route '/admin/app-control/legal-texts/{text}'
*/
export const edit = (args: { text: string | number } | [text: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: edit.url(args, options),
    method: 'post',
})

edit.definition = {
    methods: ["post"],
    url: '/admin/app-control/legal-texts/{text}',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StaffLegalTextController::edit
* @see app/Http/Controllers/StaffLegalTextController.php:54
* @route '/admin/app-control/legal-texts/{text}'
*/
edit.url = (args: { text: string | number } | [text: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { text: args }
    }

    if (Array.isArray(args)) {
        args = {
            text: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        text: args.text,
    }

    return edit.definition.url
            .replace('{text}', parsedArgs.text.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffLegalTextController::edit
* @see app/Http/Controllers/StaffLegalTextController.php:54
* @route '/admin/app-control/legal-texts/{text}'
*/
edit.post = (args: { text: string | number } | [text: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: edit.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffLegalTextController::edit
* @see app/Http/Controllers/StaffLegalTextController.php:54
* @route '/admin/app-control/legal-texts/{text}'
*/
const editForm = (args: { text: string | number } | [text: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: edit.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffLegalTextController::edit
* @see app/Http/Controllers/StaffLegalTextController.php:54
* @route '/admin/app-control/legal-texts/{text}'
*/
editForm.post = (args: { text: string | number } | [text: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: edit.url(args, options),
    method: 'post',
})

edit.form = editForm

const legalTexts = {
    publish: Object.assign(publish, publish),
    edit: Object.assign(edit, edit),
}

export default legalTexts