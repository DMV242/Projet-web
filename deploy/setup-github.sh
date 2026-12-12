#!/usr/bin/env bash
# Creates the preprod and production environments, each with its own SSH key.
# Run once by the repository owner, logged in with gh.
# Private keys go straight to GitHub. Only public keys are printed.
set -euo pipefail

repo=Darius2048/Projet-web
reviewers='[]'
for login in Darius2048 DMV242 christinaa0; do
    reviewers=$(jq -c --argjson id "$(gh api "users/$login" --jq .id)" \
        '. + [{type: "User", id: $id}]' <<<"$reviewers")
done

folder=$(mktemp -d)
trap 'rm -rf "$folder"' EXIT

# Usage: create_environment <name> <reviewers as JSON>
create_environment() {
    jq -n --argjson reviewers "$2" '{
        reviewers: $reviewers,
        deployment_branch_policy: {protected_branches: false, custom_branch_policies: true}
    }' | gh api --silent -X PUT "repos/$repo/environments/$1" --input -

    # Only main can read the key.
    if ! gh api "repos/$repo/environments/$1/deployment-branch-policies" \
        --jq '.branch_policies[].name' | grep -qx main; then
        gh api --silent -X POST "repos/$repo/environments/$1/deployment-branch-policies" -f name=main
    fi

    ssh-keygen -q -t ed25519 -N '' -C "github-$1" -f "$folder/$1"
    gh secret set DEPLOY_SSH_KEY --repo "$repo" --env "$1" < "$folder/$1"
}

create_environment preprod '[]'
create_environment production "$reviewers"

echo "Done. Give each line to the person who runs setup-server.sh:"
echo "preprod:    $(cat "$folder/preprod.pub")"
echo "production: $(cat "$folder/production.pub")"
